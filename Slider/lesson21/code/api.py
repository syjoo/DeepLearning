"""Lesson 21 서비스: 원본 Listing 21.1 을 고친 FastAPI + TorchScript 서버.
실행:  uvicorn api:app --host 127.0.0.1 --port 8000        (--reload 는 개발할 때만)
고친 점: ① confidence 계산 오류 ② 오류 종류 구분(400/413/500) ③ 내부 오류 메시지 숨김 ④ /health, 모델 버전
        ⑤ def 로 선언(추론이 CPU 를 오래 쓰므로 FastAPI 가 스레드 풀에서 돌린다) ⑥ 업로드 크기 제한(본문 해석 전 Content-Length 검사 + 디코딩 단계 검사)
"""
import logging, os
import numpy as np
import torch
from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.responses import JSONResponse
from inference import LABELS, MAX_BYTES, BadInput, TooLarge, decode_image

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.environ.get("MODEL_PATH", os.path.join(HERE, "cnn_scripted.pt"))      # 경로는 환경 변수로 바꿀 수 있게
MODEL_VERSION = os.environ.get("MODEL_VERSION", "cnn-1")
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
log = logging.getLogger("api")

model = torch.jit.load(MODEL_PATH, map_location=device)      # 시작할 때 한 번만. map_location 은 GPU 에서 저장한 파일을 CPU 에서 열 때 필요
model.eval()                                                  # Dropout·BatchNorm 을 추론 모드로

app = FastAPI(title="Fashion-MNIST classifier", version=MODEL_VERSION)


@app.middleware("http")
async def limit_body(request: Request, call_next):
    """본문이 너무 크면 FastAPI 가 multipart 를 해석(메모리·임시 파일 사용)하기 전에 413.
    shortcut: Content-Length 머리말만 본다 (chunked 전송은 못 막는다). 진짜 한도는 nginx 같은 앞단 프록시나 서버 설정에서 건다.
    """
    n = request.headers.get("content-length", "0")
    if n.isdigit() and int(n) > MAX_BYTES + 65536:            # multipart 머리말 여유 64 KB
        return JSONResponse({"detail": f"요청이 너무 크다 ({n} B)"}, status_code=413)
    return await call_next(request)


@app.get("/health")
def health():
    return {"status": "ok", "model_version": MODEL_VERSION, "device": str(device)}


@app.post("/predict")
def predict(file: UploadFile = File(...)):
    raw = file.file.read(MAX_BYTES + 1)                       # 한도보다 1 바이트만 더 읽어 보고 초과를 안다
    try:
        a = decode_image(raw)                                 # 전처리는 NumPy 서버와 같은 함수 (같은 규칙)
    except TooLarge as e:
        raise HTTPException(413, str(e))
    except BadInput as e:
        raise HTTPException(400, str(e))
    try:
        x = torch.from_numpy(a)[None, None].to(device)        # (28,28) → (1,1,28,28)
        with torch.no_grad():                                 # 기울기 기록을 끈다 (메모리 절약)
            probs = torch.softmax(model(x), dim=1)[0]
        i = int(probs.argmax())
        return {"prediction_index": i, "label": LABELS[i], "confidence": round(float(probs[i]), 4), "model_version": MODEL_VERSION}
    except Exception:
        log.exception("추론 실패")                              # 자세한 내용은 서버 로그에만
        raise HTTPException(500, "서버 내부 오류")
