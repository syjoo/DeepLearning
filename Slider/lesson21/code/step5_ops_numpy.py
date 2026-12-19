"""Step 5: 운영에서 필요한 것들 (NumPy 모델).
  ① 한 장씩 vs 묶어서(batch) 처리  ② 시작할 때 모델 파일 검증 (해시)  ③ 요청마다 걸린 시간 기록(미들웨어)  ④ 여러 장 한 번에 받는 /predict_batch
"""
import hashlib, io, json, os, shutil, tempfile, time
import numpy as np
from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.testclient import TestClient
from data import load
from inference import Predictor, BadInput, decode_image
from common_test import png_bytes

(_, _), (xte, yte) = load()
M = Predictor()

print("== ① 한 장씩 vs 묶어서 (NumPy MLP, 같은 PC) ==")
print(f"{'묶음 크기':>8}{'장당 시간(µs)':>16}{'초당 장수':>12}")
for b in (1, 16, 128, 1024):
    x = xte[:b]
    n = max(1, 2000 // b)
    t = time.perf_counter()
    for _ in range(n):
        M.predict_array(x)
    per = (time.perf_counter() - t) / (n * b)
    print(f"{b:>8}{per * 1e6:>16.1f}{1 / per:>12.0f}")


def load_verified(folder):
    """시작할 때 weights.npz 의 sha256 이 manifest 와 같은지 확인한다. 다르면 서비스를 켜지 않는다 (Lesson 20 의 검증을 서비스에 연결)."""
    man = json.load(open(os.path.join(folder, "manifest.json"), encoding="utf-8"))
    got = hashlib.sha256(open(os.path.join(folder, "weights.npz"), "rb").read()).hexdigest()
    if got != man["files"]["weights.npz"]:
        raise RuntimeError("모델 파일의 해시가 manifest 와 다르다: 서비스를 시작하지 않는다")
    return Predictor(folder)


print("\n== ② 시작할 때 모델 검증 ==")
src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model")
print("정상 파일:", load_verified(src).version, "로 시작")
tmp = tempfile.mkdtemp()
try:
    shutil.copytree(src, tmp, dirs_exist_ok=True)
    raw = bytearray(open(os.path.join(tmp, "weights.npz"), "rb").read())
    raw[len(raw) // 2] ^= 1                                       # 가운데 1비트 변조
    open(os.path.join(tmp, "weights.npz"), "wb").write(bytes(raw))
    try:
        load_verified(tmp); print("변조 파일: 통과 (!)")
    except RuntimeError as e:
        print("변조 파일:", e)
finally:
    shutil.rmtree(tmp)

app = FastAPI()


@app.middleware("http")
async def timing(request: Request, call_next):
    t = time.perf_counter()
    resp = await call_next(request)
    resp.headers["X-Process-Time-ms"] = f"{(time.perf_counter() - t) * 1000:.2f}"        # 운영에서는 이 값을 로그·지표로 보낸다
    return resp


@app.post("/predict_batch")
def predict_batch(files: list[UploadFile] = File(...)):
    if len(files) > 64:
        raise HTTPException(413, "한 번에 64장까지")
    try:
        x = np.stack([decode_image(f.file.read()) for f in files])
    except BadInput as e:
        raise HTTPException(400, str(e))
    p = M.predict_array(x)                                         # 한 번의 행렬 곱으로 전부 처리
    return {"predictions": p.argmax(1).tolist(), "model_version": M.version}


print("\n== ③ ④ 미들웨어와 배치 엔드포인트 ==")
c = TestClient(app)
files = [("files", (f"{i}.png", png_bytes(xte[i]), "image/png")) for i in range(32)]
r = c.post("/predict_batch", files=files)
print(r.status_code, r.json()["predictions"][:8], "정답", yte[:8].tolist(), "| X-Process-Time-ms", r.headers["X-Process-Time-ms"])
one = np.array([M.predict_bytes(png_bytes(xte[i]))["prediction_index"] for i in range(32)])
print("한 장씩 보낸 결과와 같은가:", bool((one == np.array(r.json()["predictions"])).all()))
print("65장:", c.post("/predict_batch", files=[("files", ("a.png", png_bytes(xte[0]), "image/png"))] * 65).status_code)
