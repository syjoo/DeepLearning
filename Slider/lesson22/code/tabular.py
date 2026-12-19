"""Lesson 22 표 데이터 공통: 합성 '고객 이탈(churn)' 데이터와 평가 지표 (NumPy).
열: tenure(가입 개월), charge(월 요금, 일부 결측), calls(상담 횟수), contract(계약 종류 3가지), zip(우편번호 같은 500가지 식별자), noise1, noise2(무관한 열)
규칙(정답): 이탈 위험 = '월 단위 계약이고 상담이 잦고 가입이 짧다' 같은 조건의 조합 + 요금이 높을수록 조금 더 + 무작위. 이탈은 드물다(약 5%).
"""
import numpy as np

COLS = ["tenure", "charge", "calls", "contract", "zip", "noise1", "noise2"]


def make(n=20000, seed=0):
    r = np.random.default_rng(seed)
    tenure = r.integers(1, 73, n).astype(float)
    charge = r.normal(70, 25, n).clip(20, 150)
    calls = r.poisson(1.2, n).astype(float)
    contract = r.integers(0, 3, n).astype(float)                 # 0 월 단위, 1 1년, 2 2년
    zipc = r.integers(0, 500, n).astype(float)                   # 값 자체에 의미가 없는 식별자
    z = (-2.7 + 2.5 * ((contract == 0) & (calls >= 3) & (tenure < 24)) + 1.2 * (contract == 0) + 0.8 * (calls >= 4)
         - 0.03 * tenure + 0.012 * (charge - 70))
    y = (r.random(n) < 1 / (1 + np.exp(-z))).astype(int)
    X = np.stack([tenure, charge, calls, contract, zipc, r.normal(size=n), r.normal(size=n)], 1)
    X[r.random(n) < 0.10, 1] = np.nan                            # 요금 10% 결측
    return X, y


def split(X, y, seed=1):
    i = np.random.default_rng(seed).permutation(len(y)); a, b = int(.6 * len(y)), int(.8 * len(y))
    return [(X[j], y[j]) for j in (i[:a], i[a:b], i[b:])]          # 학습 / 검증 / 시험


def average_precision(y, s):
    """PR 곡선 아래 넓이(AP). 점수 높은 순으로 보며 '양성을 찾을 때마다' 그 시점의 정밀도를 평균."""
    o = np.argsort(-s); hit = y[o]
    prec = np.cumsum(hit) / np.arange(1, len(y) + 1)
    return float((prec * hit).sum() / max(hit.sum(), 1))


def prf(y, pred):
    tp = ((pred == 1) & (y == 1)).sum(); fp = ((pred == 1) & (y == 0)).sum(); fn = ((pred == 0) & (y == 1)).sum()
    p = tp / max(tp + fp, 1); r = tp / max(tp + fn, 1)
    return float(p), float(r), float(2 * p * r / max(p + r, 1e-12))


def best_threshold(y, s):
    """검증 데이터에서 F1 이 가장 높은 문턱값."""
    ts = np.quantile(s, np.linspace(0.5, 0.995, 100))
    return max(ts, key=lambda t: prf(y, (s >= t).astype(int))[2])


def permutation_importance(predict, X, y, metric, seed=0, repeats=3):
    """한 열의 값을 섞었을 때 점수가 얼마나 떨어지나 (모델 종류와 무관하게 쓸 수 있는 설명 방법)."""
    r = np.random.default_rng(seed); base = metric(y, predict(X)); out = []
    for j in range(X.shape[1]):
        d = []
        for _ in range(repeats):
            Xp = X.copy(); Xp[:, j] = Xp[r.permutation(len(X)), j]
            d.append(base - metric(y, predict(Xp)))
        out.append(float(np.mean(d)))
    return base, out
