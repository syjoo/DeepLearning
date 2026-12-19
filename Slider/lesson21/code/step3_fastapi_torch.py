"""Step 3: FastAPI + TorchScript. 웹 서버를 띄우지 않고 TestClient 로 코드 안에서 요청을 보내 확인한다.
  ① 원본 Listing 21.1 을 그대로 돌리면?  ② 고친 api.py  ③ 오류 응답  ④ 자동 문서(/docs)  ⑤ 직접 호출과 같은 답인가
"""
import io, warnings
warnings.filterwarnings("ignore")
import numpy as np
import torch
from fastapi.testclient import TestClient
from data import load
from common_test import png_bytes

(_, _), (xte, yte) = load()
img = png_bytes(xte[0])
files = lambda b, name="a.png": {"file": (name, b, "image/png")}

print("== ① 원본 Listing 21.1 그대로 ==")
import original_api
c0 = TestClient(original_api.app)
r = c0.post("/predict/", files=files(img))
print(r.status_code, r.json(), "| 정답:", int(yte[0]))

print("\n== ② 고친 api.py ==")
import api
c = TestClient(api.app)
print("GET  /health  ", c.get("/health").json())
r = c.post("/predict", files=files(img))
print("POST /predict ", r.status_code, r.json())

print("\n== ③ 오류 응답: 상태 코드가 무엇을 말하나 ==")
cases = {"파일을 안 보냄": lambda: c.post("/predict"),
         "이미지 아님": lambda: c.post("/predict", files=files(b"hello", "a.txt")),
         "3000x3000 그림": lambda: c.post("/predict", files=files(png_bytes(np.zeros((28, 28), np.float32), size=3000))),
         "2 MB 초과": lambda: c.post("/predict", files=files(b"0" * (2 * 1024 * 1024 + 5))),
         "본문 5 MB (해석 전 거부)": lambda: c.post("/predict", files=files(b"0" * (5 * 1024 * 1024))),
         "없는 주소": lambda: c.get("/nothing"),
         "GET 으로 /predict": lambda: c.get("/predict")}
for k, f in cases.items():
    r = f()
    print(f"{k:<18}{r.status_code}  {str(r.json())[:90]}")
r = c0.post("/predict/", files=files(b"hello", "a.txt"))
print(f"{'(원본) 이미지 아님':<18}{r.status_code}  {str(r.json())[:90]}")

print("\n== ④ 자동 문서 ==")
print("/docs", c.get("/docs").status_code, "| /openapi.json 경로:", list(c.get("/openapi.json").json()["paths"]))

print("\n== ⑤ 서비스를 거쳐도 같은 답인가 (시험 500장) ==")
with torch.no_grad():
    direct = api.model(torch.from_numpy(xte[:500])[:, None].to(api.device)).argmax(1).cpu().numpy()
via = np.array([c.post("/predict", files=files(png_bytes(x))).json()["prediction_index"] for x in xte[:500]])
print(f"직접 호출과 같은 예측 비율 {np.mean(direct == via):.4f}   서비스 정확도 {np.mean(via == yte[:500]):.4f}")
