"""Step 3. 학습률과 '파국적 망각' (NumPy), 층별 학습률, 점진적 해동. 식 (19.1): θ ← θ − η ∇L
목표 = 잡음 사진 200장(클래스당 20). 전체 미세조정에서 η 를 바꾸며 본다:
  · 목표 정확도   · 망각: 원래 머리 W3 를 다시 붙인 몸통이 깨끗한 원천 과제를 얼마나 아직 푸는가   · 이동량: 몸통 가중치가 얼마나 움직였나
실행: python step3_lr_forgetting_numpy.py   (Step 1 먼저)
"""
import numpy as np
from data import load
from transfer_np import new_head, fit, acc, subset, noisy

SEEDS, EP = 5, 40


def drift(p, base):
    return float(np.sqrt(sum(((p[k] - base[k]) ** 2).sum() for k in ("W1", "W2")) / sum((base[k] ** 2).sum() for k in ("W1", "W2"))))


def evaluate(p, base, x, y, xt, yt, xs, ys):
    """목표 정확도, 원천(깨끗) 정확도(원래 머리 복원), 몸통 이동량."""
    q = dict(p); q["W3"], q["b3"] = base["W3"], base["b3"]
    return acc(p, xt, yt), acc(q, xs, ys), drift(p, base)


if __name__ == "__main__":
    (xtr, ytr), (xte, yte) = load()
    base = dict(np.load("_pretrained.npz"))
    x, y = subset(noisy(xtr), ytr, range(10), per_class=20)
    xt = noisy(xte)
    print(f"출발점(미세조정 전): 원천 정확도 {acc(base, xte, yte):.3f}")
    rows = {}
    configs = {
        "η=1e-4":            dict(lr=1e-4),
        "η=1e-3":            dict(lr=1e-3),
        "η=1e-2":            dict(lr=1e-2),
        "층별: 몸통 1e-4 · 머리 1e-3": dict(lrs={"1": 1e-4, "2": 1e-4, "3": 1e-3}),
    }
    for name, kw in configs.items():
        r = []
        for s in range(SEEDS):
            p = fit(new_head(base, 10, s), x, y, epochs=EP, batch=16, seed=s, **kw)
            r.append(evaluate(p, base, x, y, xt, yte, xte, yte))
        rows[name] = np.mean(r, axis=0)
    r = []                                                    # 점진적 해동: 머리 → +2층 → +1층 (Adam 새로)
    for s in range(SEEDS):
        p = new_head(base, 10, s)
        for frozen in (("1", "2"), ("1",), ()):
            fit(p, x, y, epochs=EP // 2 if frozen != () else EP, batch=16, seed=s, frozen=frozen, lr=1e-3 if frozen == ("1", "2") else 3e-4)
        r.append(evaluate(p, base, x, y, xt, yte, xte, yte))
    rows["점진적 해동 (머리→2층→1층)"] = np.mean(r, axis=0)
    print(f"{'설정':32s} 목표 정확도  원천 정확도(망각)  몸통 이동량")
    for k, (a, b, c) in rows.items():
        print(f"{k:32s} {a:8.3f}   {b:12.3f}     {c:8.3f}")
    assert rows["η=1e-2"][1] < rows["η=1e-4"][1] - 0.15        # η 가 크면 원천 능력이 무너진다 (망각)
    assert rows["η=1e-2"][2] > 5 * rows["η=1e-4"][2]           # 이동량도 훨씬 크다
    d = rows["층별: 몸통 1e-4 · 머리 1e-3"]                       # 층별 학습률: 목표 성능은 비슷, 망각은 훨씬 적다
    assert d[0] > rows["η=1e-3"][0] - 0.01 and d[1] > rows["η=1e-3"][1] + 0.08
    np.save("_forgetting.npy", rows, allow_pickle=True)
