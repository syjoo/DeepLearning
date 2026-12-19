"""실습 문제 5개의 솔루션. 각 문제는 assert 로 검증한다."""
import time
import numpy as np
import torch
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from data import load
from inference import Predictor, LABELS
from common_test import png_bytes

(_, _), (xte, yte) = load()
M = Predictor()

# ---- 문제 1. 원본의 confidence 오류 고치기: probs.max(dim=1).item() ----
probs = torch.softmax(torch.tensor([[1.0, 3.0, 2.0]]), dim=1)
try:
    probs.max(dim=1).item()                       # max(dim=1) 은 (값, 위치) 묶음을 돌려주므로 .item() 이 없다
    raise AssertionError("오류가 나야 한다")
except AttributeError:
    pass
c1 = probs.max().item()                           # 방법 ①: dim 없이 전체 최댓값
c2 = probs.max(dim=1).values.item()               # 방법 ②: 묶음에서 '값'만
c3 = probs[0, probs.argmax(1).item()].item()      # 방법 ③: 이미 구한 예측 위치로 꺼내기
assert c1 == c2 == c3 and abs(c1 - 0.6652409) < 1e-6
print("문제 1: 세 방법 모두", round(c1, 4))

# ---- 문제 2. 상위 3개 후보 (top-3) 를 돌려주는 함수 ----
def top3(pred: Predictor, raw: bytes):
    from inference import decode_image
    p = pred.predict_array(decode_image(raw)[None])[0]
    idx = np.argsort(-p)[:3]
    return [{"label": LABELS[i], "prob": round(float(p[i]), 4)} for i in idx]

r = top3(M, png_bytes(xte[0]))
assert r[0]["label"] == M.predict_bytes(png_bytes(xte[0]))["label"]                     # 1등은 predict 와 같다
assert r[0]["prob"] >= r[1]["prob"] >= r[2]["prob"] and sum(x["prob"] for x in r) <= 1.0001
print("문제 2:", r)

# ---- 문제 3. 지연 시간: 평균보다 중앙값·95% 를 보는 이유 ----
lat = np.array([10.0] * 95 + [500.0] * 5)         # 95개는 10 ms, 5개는 500 ms
mean, med, p95, p99 = lat.mean(), np.median(lat), np.percentile(lat, 95), np.percentile(lat, 99)
assert (mean, med) == (34.5, 10.0) and p99 == 500.0
print(f"문제 3: 평균 {mean} / 중앙값 {med} / 95% {p95:.1f} (보간) / 99% {p99}  → 평균은 느린 5%를 숨기고, 꼬리(p99)가 최악의 경험이다")

# ---- 문제 4. /health 와 /ready 를 나누기 ----
state = {"model": None}                           # 모델을 읽는 중에는 None
app4 = FastAPI()

@app4.get("/health")
def health():
    return {"status": "alive"}                    # 프로세스가 살아 있는가

@app4.get("/ready")
def ready():
    if state["model"] is None:
        raise HTTPException(503, "모델을 아직 읽는 중")     # 503: 지금은 받을 수 없다 (로드밸런서가 요청을 보내지 않는다)
    return {"status": "ready"}

c = TestClient(app4)
assert c.get("/health").status_code == 200 and c.get("/ready").status_code == 503
state["model"] = M
assert c.get("/ready").status_code == 200
print("문제 4: 읽는 중 /health 200, /ready 503 → 로드 후 /ready 200")

# ---- 문제 5. 같은 사용자의 요청 횟수 제한 (슬라이딩 윈도우) ----
class RateLimiter:
    def __init__(self, limit, window, clock=time.monotonic):
        self.limit, self.window, self.clock, self.log = limit, window, clock, {}

    def allow(self, who):
        now = self.clock()
        q = [t for t in self.log.get(who, []) if now - t < self.window]       # 창 안의 요청만 남긴다
        ok = len(q) < self.limit
        if ok:
            q.append(now)
        self.log[who] = q
        return ok

now = [0.0]
rl = RateLimiter(3, 10, clock=lambda: now[0])
assert [rl.allow("a") for _ in range(4)] == [True, True, True, False]                # 4번째는 막힌다 (HTTP 429)
assert rl.allow("b")                                                                  # 다른 사용자는 별개
now[0] = 10.5
assert rl.allow("a")                                                                  # 창이 지나면 다시 허용
print("문제 5: 3회/10초 제한 동작 확인 (초과 시 429)")
print("\n모든 assert 통과")
