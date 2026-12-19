"""Step 6 (시계열, NumPy): 기준선, 선형 자기회귀, 그리고 '데이터 누수' 함정."""
import numpy as np
from timeseries import *

s = make()
tr, va, te = time_split(s)
(Xtr, Ytr), (Xva, Yva), (Xte, Yte) = windows(tr), windows(va), windows(te)
print(f"전체 {len(s)}일, 창 입력 {L}일 → 예측 {H}일. 학습 창 {len(Xtr)}, 검증 창 {len(Xva)}, 시험 창 {len(Xte)} (시험은 마지막 300일, 수준 변화 포함)")

print("\n== ① 기준선(baseline) 먼저 ==")
naive = lambda X: np.repeat(X[:, -1:], H, 1)                       # 마지막 값을 그대로
snaive = lambda X: X[:, -7:][:, np.arange(H) % 7]                  # 7일 전 같은 요일 값
for n, f in [("naive (마지막 값)", naive), ("seasonal naive (7일 전)", snaive)]:
    print(f"{n:<24} 시험 MAE {mae(f(Xte), Yte):.3f}")


def fit_ar(X, Y, lam=1.0):
    """선형 자기회귀: Y ≈ [X,1] W (릿지 최소제곱). 평균으로 빼 수준에 덜 민감하게 만든다."""
    m = X.mean(1, keepdims=True)
    A = np.hstack([X - m, np.ones((len(X), 1))])
    W = np.linalg.solve(A.T @ A + lam * np.eye(A.shape[1]), A.T @ (Y - m))
    return lambda Z: (np.hstack([Z - Z.mean(1, keepdims=True), np.ones((len(Z), 1))]) @ W) + Z.mean(1, keepdims=True)


ar = fit_ar(Xtr, Ytr)
print(f"{'선형 자기회귀(AR, NumPy)':<22} 시험 MAE {mae(ar(Xte), Yte):.3f}   (검증 MAE {mae(ar(Xva), Yva):.3f})")

print("\n== ② 데이터 누수: 같은 시험 창을 두 가지 방법으로 평가 ==")
Xall, Yall = windows(s)
last = np.arange(len(Xall) - len(Xte), len(Xall))                  # 마지막 시험 구간의 창 번호
test_i = np.sort(np.random.default_rng(0).choice(last, size=len(last) // 5, replace=False))     # 그중 무작위 20%
train_i = np.setdiff1d(np.arange(len(Xall)), test_i)                # 나머지 전부 (시험 창의 이웃·같은 시기 포함)


def fit_knn(X, Y, k=3):
    """가장 단순한 '외우는' 모델: 학습 창 중 가장 비슷한 k 개의 미래를 평균 (NumPy)."""
    def f(Z):
        d = ((Z[:, None, :] - X[None, :, :]) ** 2).sum(-1)
        return Y[np.argsort(d, 1)[:, :k]].mean(1)
    return f


T, Ytest = Xall[test_i], Yall[test_i]
print(f"{'모델':<22}{'누수 분할':>12}{'시간 순서 분할':>16}")
for name, fit in [("선형 AR (파라미터 29개)", fit_ar), ("k-NN (학습 창을 외움)", fit_knn)]:
    leak = fit(Xall[train_i], Yall[train_i]); hon = fit(Xtr, Ytr)
    print(f"{name:<22}{mae(leak(T), Ytest):>12.3f}{mae(hon(T), Ytest):>16.3f}")
print("→ 단순한 모델은 누수에 둔감하지만, 외우는 모델은 누수 분할에서 훨씬 좋아 보인다. 시험 구간의 수준 변화(+10)를 학습에서 미리 본 덕분이다")
