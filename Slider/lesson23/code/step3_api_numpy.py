"""Step 3 (NumPy): 인터페이스 — 예측 + 확신도 + 짧은 근거, 모르면 사람에게, 모델은 바꿔 끼운다."""
import numpy as np
from common import *


class Model:
    """API 가 아는 것은 이 두 가지뿐이다 (predict_proba, explain). 모델 내부는 모른다."""
    def __init__(self, W, b, name): self.W, self.b, self.name = W, b, name
    def predict_proba(self, x): return predict_proba(self.W, self.b, x)
    def explain(self, x, k, top=3):
        """그 의도 쪽으로 가장 크게 기여한 단어: (단어 개수 × 가중치)."""
        contrib = x[0] * self.W[:, k]
        return [int(i) for i in np.argsort(-contrib)[:top] if contrib[i] > 0]


def word_name(i):
    if i == OOV: return "<모르는 단어>"
    if i < K * N_FORMAL: return f"{INTENTS[i // N_FORMAL]}_공식{i % N_FORMAL}"
    j = i - K * N_FORMAL
    if j < K * N_INFORMAL: return f"{INTENTS[j // N_INFORMAL]}_구어{j % N_INFORMAL}"
    return f"잡담{j - K * N_INFORMAL - 0}"


def api(model, request, thr=0.7):
    """요청(dict) → 응답(dict). 경계에서 입력을 검사하고, 어떤 경우에도 약속한 모양으로 답한다."""
    words = request.get("words") if isinstance(request, dict) else None
    if not isinstance(words, list) or not words or not all(isinstance(w, int) and 0 <= w <= OOV for w in words):
        return {"status": "error", "message": "words 는 0~%d 정수 목록이어야 한다" % OOV}
    x = np.bincount(words, minlength=F_DIM)[None, :].astype(float)
    try:
        p = model.predict_proba(x)[0]
    except Exception as e:                                       # 모델이 죽어도 서비스는 약속한 모양으로 답한다
        return {"status": "fallback", "intent": "사람 검토", "confidence": 0.0, "reason": f"모델 오류: {type(e).__name__}", "model": model.name}
    k = int(p.argmax()); conf = float(p[k])
    if conf < thr:                                               # 모르면 모른다고 한다 (사람에게 넘김)
        return {"status": "abstain", "intent": "사람 검토", "confidence": round(conf, 3), "reason": "확신도가 기준 미만", "model": model.name}
    why = [word_name(i) for i in model.explain(x, k)]
    return {"status": "ok", "intent": INTENTS[k], "confidence": round(conf, 3), "reason": "근거 단어: " + ", ".join(why), "model": model.name}


Xtr, ytr, _ = make_emails(4000, 1)
mA = Model(*fit(Xtr, ytr, epochs=300), "v1")
mB = Model(*fit(Xtr, ytr, epochs=600), "v2")                     # 더 오래 학습한 새 버전
X, y, _ = make_emails(5, 3)
print("== ① 정상 요청 ==")
for i in range(3):
    words = [int(j) for j in np.repeat(np.arange(F_DIM), X[i].astype(int))]
    print(f"정답 {INTENTS[y[i]]:<4}→", api(mA, {"words": words}))

print("\n== ② 모르는 단어만 온다 → 사람에게 ==")
print(api(mA, {"words": [OOV] * 6 + [100, 101]}))
print("\n== ③ 잘못된 입력은 경계에서 막는다 ==")
for bad in [{}, {"words": []}, {"words": ["a"]}, {"words": [9999]}, None]:
    r = api(mA, bad); print(f"{str(bad):<22}→ {r['status']}: {r['message']}"); assert r["status"] == "error"

print("\n== ④ 모델이 고장나도 약속한 모양으로 답한다 ==")
class Broken(Model):
    def predict_proba(self, x): raise RuntimeError("GPU 메모리 부족")
print(api(Broken(mA.W, mA.b, "v-broken"), {"words": [1, 2, 3]}))

print("\n== ⑤ API 는 그대로, 모델만 v1 → v2 로 바꾼다 ==")
words = [int(j) for j in np.repeat(np.arange(F_DIM), X[0].astype(int))]
for m in (mA, mB):
    r = api(m, {"words": words}); assert set(r) == {"status", "intent", "confidence", "reason", "model"}
    print(r["model"], r["intent"], r["confidence"])
print("→ 응답의 모양(스키마)이 같으니 호출하는 쪽은 모델이 바뀐 것을 모른다. 응답에 모델 버전을 넣어 추적한다")
