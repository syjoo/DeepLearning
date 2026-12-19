"""Step 4 (표 데이터, NumPy): 정확도 함정, 결측·범주 처리, 로지스틱 회귀, permutation importance."""
import numpy as np
from tabular import *

X, y = make()
(Xtr, ytr), (Xva, yva), (Xte, yte) = split(X, y)
print(f"데이터 {X.shape}, 이탈 비율 {y.mean():.3f}, 요금 결측 {np.isnan(X[:, 1]).mean():.2f}")

print("\n== ① 정확도 함정: 전부 '이탈 안 함'이라고 답하면? ==")
acc0 = float((yte == 0).mean()); p, r, f = prf(yte, np.zeros_like(yte))
print(f"정확도 {acc0:.4f}  재현율 {r:.2f}  (이탈 고객을 한 명도 못 찾는데 정확도는 높다) → 불균형에서는 정밀도·재현율·AP 를 본다")


def prep(X, med, onehot_zip=False):
    """결측은 학습 데이터의 중앙값으로 채우고 '결측이었다'는 표시 열을 더한다. 계약은 원-핫. 숫자는 표준화는 하지 않고 대략 척도만 맞춘다."""
    Z = X.copy()
    miss = np.isnan(Z[:, 1]).astype(float); Z[:, 1] = np.where(np.isnan(Z[:, 1]), med, Z[:, 1])
    oh = np.eye(3)[Z[:, 3].astype(int)]
    cols = [Z[:, 0] / 72, Z[:, 1] / 100, Z[:, 2] / 5, Z[:, 5], Z[:, 6], miss]
    F = np.column_stack(cols + [oh])
    if onehot_zip:
        F = np.column_stack([F, np.eye(500)[Z[:, 4].astype(int)]])
    else:
        F = np.column_stack([F, Z[:, 4] / 500])                  # 나쁜 예: 식별자를 '크기가 있는 숫자'로 취급
    return F


def fit_logreg(F, y, lr=0.5, epochs=300, l2=1e-4):
    w = np.zeros(F.shape[1]); b = np.log(y.mean() / (1 - y.mean()))
    for _ in range(epochs):
        p = 1 / (1 + np.exp(-(F @ w + b)))
        w -= lr * (F.T @ (p - y) / len(y) + l2 * w); b -= lr * (p - y).mean()
    return w, b


med = np.nanmedian(Xtr[:, 1])
print("\n== ② NumPy 로지스틱 회귀 (원-핫 + 결측 표시 열) ==")
for name, oh in [("식별자를 숫자 한 열로", False), ("식별자를 원-핫 500열로", True)]:
    Ftr, Fva, Fte = (prep(a, med, oh) for a in (Xtr, Xva, Xte))
    w, b = fit_logreg(Ftr, ytr)
    sv, st = (1 / (1 + np.exp(-(F @ w + b))) for F in (Fva, Fte))
    t = best_threshold(yva, sv); pr = prf(yte, (st >= t).astype(int))
    print(f"{name:<22} 시험 AP {average_precision(yte, st):.3f}  (정밀도 {pr[0]:.2f} 재현율 {pr[1]:.2f} F1 {pr[2]:.2f})")

print("\n== ③ permutation importance: 어떤 열이 예측에 중요한가 (로지스틱 회귀, 시험 데이터) ==")
Ftr = prep(Xtr, med); w, b = fit_logreg(Ftr, ytr)
pred = lambda Xr: 1 / (1 + np.exp(-(prep(Xr, med) @ w + b)))
base, imp = permutation_importance(pred, Xte, yte, average_precision)
print(f"기준 AP {base:.3f}")
for j in np.argsort(imp)[::-1]:
    print(f"  {COLS[j]:<9} AP 하락 {imp[j]:+.4f}")
print("→ 무관한 열(noise1, noise2, zip)은 0 근처, 진짜 원인 열은 크게 떨어진다. 이것이 '왜 그렇게 예측했나'의 가장 간단한 답이다")
