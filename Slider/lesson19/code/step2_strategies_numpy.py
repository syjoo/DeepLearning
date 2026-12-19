"""Step 2. 세 가지 전략 비교 (NumPy). 목표 과제 = 잡음 낀 사진, 라벨은 클래스당 20장 (모두 200장)뿐.
  처음부터 / 특징 추출(몸통 얼림) / 부분 미세조정(첫 층만 얼림) / 전체 미세조정
두 가지 환경: 가까운 환경(깨끗한 사진, 사전 학습과 같음) / 먼 환경(잡음 사진). 얼릴 층 수의 최적값이 달라진다.
실행: python step2_strategies_numpy.py   (Step 1 먼저)
"""
import numpy as np
from data import load
from transfer_np import init, new_head, fit, acc, subset, noisy

PER, SEEDS, EP = 20, 5, 40


def run(base, x, y, xt, yt, kind):
    out = []
    for s in range(SEEDS):
        kw = dict(epochs=EP, batch=16, seed=s)
        if kind == "처음부터":          p = fit(init(10, s), x, y, **kw)
        elif kind == "특징 추출":       p = fit(new_head(base, 10, s), x, y, frozen=("1", "2"), **kw)
        elif kind == "부분 미세조정":   p = fit(new_head(base, 10, s), x, y, frozen=("1",), **kw)
        else:                           p = fit(new_head(base, 10, s), x, y, **kw)
        out.append(acc(p, xt, yt))
    return np.mean(out), np.std(out)


if __name__ == "__main__":
    (xtr, ytr), (xte, yte) = load()
    base = dict(np.load("_pretrained.npz"))
    kinds = ["처음부터", "특징 추출", "부분 미세조정", "전체 미세조정"]
    res = {}
    for title, f in (("먼 환경 = 잡음 사진", noisy), ("가까운 환경 = 깨끗한 사진", lambda v: v)):
        x, y = subset(f(xtr), ytr, range(10), per_class=PER)
        print(f"[{title}] 학습 {len(x)}장, 시험 10000장, {SEEDS}회 평균")
        res[title] = {k: run(base, x, y, f(xte), yte, k) for k in kinds}
        for k, (m, sd) in res[title].items():
            print(f"  {k:8s} {m:.3f} ± {sd:.3f}")
    n, c = res["먼 환경 = 잡음 사진"], res["가까운 환경 = 깨끗한 사진"]
    assert c["특징 추출"][0] > c["처음부터"][0] + 0.08                           # 가까운 환경: 몸통을 얼려도 크게 이득
    assert n["특징 추출"][0] < n["처음부터"][0] and n["전체 미세조정"][0] > n["처음부터"][0] + 0.02   # 먼 환경: 얼리면 손해, 전체 조정이 최고
    np.save("_strategies.npy", res, allow_pickle=True)
