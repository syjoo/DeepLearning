"""실습 문제 5개의 솔루션 (모든 문제는 assert 로 검증한다)."""
import hashlib, json
import numpy as np
from common import *

print("== 문제 1: 설정 해시 — 키 순서가 달라도 같은 설정이면 같은 해시 ==")
def cfg_hash(cfg): return hashlib.sha256(json.dumps(cfg, sort_keys=True).encode()).hexdigest()[:12]
assert cfg_hash({"lr": 0.5, "epochs": 300}) == cfg_hash({"epochs": 300, "lr": 0.5})
assert cfg_hash({"lr": 0.5, "epochs": 300}) != cfg_hash({"lr": 0.5, "epochs": 301})
print("통과")

print("\n== 문제 2: PSI 를 직접 계산 (같은 분포 ≈ 0, 다른 분포 > 0.25) ==")
def psi(p, q, eps=1e-4):
    p = np.asarray(p, float) / np.sum(p) + eps; q = np.asarray(q, float) / np.sum(q) + eps
    return float(((q - p) * np.log(q / p)).sum())
assert psi([25, 25, 25, 25], [25, 25, 25, 25]) < 1e-9
assert psi([25, 25, 25, 25], [70, 20, 5, 5]) > 0.25
print(f"[25,25,25,25] 대 [70,20,5,5]: PSI {psi([25,25,25,25], [70,20,5,5]):.2f}")

print("\n== 문제 3: 집단별 지표 함수 — 빈 집단은 건너뛰고 가장 나쁜 집단을 알려 준다 ==")
def by_group(correct, group):
    r = {int(g): float(correct[group == g].mean()) for g in np.unique(group)}
    return r, min(r, key=r.get)
c = np.array([1, 1, 1, 1, 0, 0, 1, 0]); g = np.array([0, 0, 0, 0, 1, 1, 1, 1])
r, worst = by_group(c, g); assert r == {0: 1.0, 1: 0.25} and worst == 1
print(r, "→ 가장 나쁜 집단", worst, "(전체 평균은", c.mean(), "이라 한 집단의 문제가 가려진다)")

print("\n== 문제 4: 확신도 기준과 자동 답변율 · 자동 답변의 정확도 (기준을 올리면?) ==")
Xtr, ytr, _ = make_emails(4000, 1); W, b = fit(Xtr, ytr, epochs=300)
X, y, _ = make_emails(3000, 5); P = predict_proba(W, b, X); conf = P.max(1); ok = P.argmax(1) == y
rows = []
for t in [0.5, 0.7, 0.9]:
    m = conf >= t; rows.append((t, m.mean(), ok[m].mean())); print(f"기준 {t}: 자동 답변율 {m.mean():.3f}, 그중 정확도 {ok[m].mean():.3f}")
assert rows[0][1] > rows[1][1] > rows[2][1] and rows[0][2] <= rows[2][2]        # 기준을 올리면 덜 답하고 더 정확하다

print("\n== 문제 5: API 응답 검사기 — 약속한 모양이 아니면 오류 ==")
KEYS = {"status": str, "intent": str, "confidence": float, "reason": str, "model": str}
def check_response(r):
    if set(r) != set(KEYS): raise ValueError(f"키가 다르다: {sorted(set(r) ^ set(KEYS))}")
    for k, t in KEYS.items():
        if not isinstance(r[k], t): raise TypeError(f"{k} 는 {t.__name__} 이어야 한다")
    if not 0.0 <= r["confidence"] <= 1.0: raise ValueError("confidence 범위 오류")
    return True
ok_r = {"status": "ok", "intent": "환불", "confidence": 0.9, "reason": "x", "model": "v1"}
assert check_response(ok_r)
for bad in [{**ok_r, "confidence": 1.5}, {k: v for k, v in ok_r.items() if k != "model"}, {**ok_r, "confidence": "0.9"}]:
    try: check_response(bad); raise SystemExit("잡아내지 못했다")
    except (ValueError, TypeError) as e: print("잡아냄:", e)
print("\n모든 풀이 통과")
