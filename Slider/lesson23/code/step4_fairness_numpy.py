"""Step 4 (NumPy): 책임 — 평균 정확도 뒤에 숨은 집단 간 격차, 그리고 완화와 기록."""
import numpy as np
from common import *

def report(tag, W, b, X, y, g):
    P = predict_proba(W, b, X); c = P.max(1)
    out = {"전체": accuracy(P, y), "공식체": accuracy(P[g == 0], y[g == 0]), "구어체": accuracy(P[g == 1], y[g == 1])}
    cov = {k: float((c[m] >= 0.7).mean()) for k, m in [("공식체", g == 0), ("구어체", g == 1)]}
    print(f"{tag:<22} 전체 {out['전체']:.3f}  공식체 {out['공식체']:.3f}  구어체 {out['구어체']:.3f}  격차 {out['공식체'] - out['구어체']:+.3f}   자동답변율 공식 {cov['공식체']:.2f} / 구어 {cov['구어체']:.2f}")
    return out

Xte, yte, gte = make_emails(6000, 2)                              # 시험 데이터에서 구어체는 10 %
print(f"시험 {len(yte)}통, 구어체 {int(gte.sum())}통 ({gte.mean():.0%})\n")
Xtr, ytr, gtr = make_emails(4000, 1)
print("== ① 평균만 보면 ==")
W, b = fit(Xtr, ytr, epochs=300); r0 = report("기본", W, b, Xte, yte, gte)
print("→ 전체 숫자는 좋아 보이지만 구어체 이메일은 더 자주 틀리고, 자동으로 답을 받는 비율도 낮다")

print("\n== ② 완화: 구어체 표본에 가중치 (학습 때 더 크게 반영) ==")
for wt in [3, 6]:
    sw = np.where(gtr == 1, wt, 1.0)
    W2, b2 = fit(Xtr, ytr, epochs=300, sample_w=sw); report(f"구어체 가중치 ×{wt}", W2, b2, Xte, yte, gte)

print("\n== ③ 더 근본적인 해결: 구어체 데이터를 더 모은다 (구어체 비율 10 % → 30 %) ==")
Xm, ym, gm = make_emails(4000, 1, informal_rate=0.30)
W3, b3 = fit(Xm, ym, epochs=300); report("데이터 보강", W3, b3, Xte, yte, gte)
print("\n→ 가중치는 있는 데이터를 재사용할 뿐이다. 모자란 것이 '데이터'라면 데이터를 모아야 한다. 어느 쪽이든 격차와 완화 내용을 기록으로 남긴다")
print("\n[기록 예: 모델 카드]")
print(f"  평가 집단: 공식체 / 구어체   알려진 한계: 구어체 정확도 {r0['구어체']:.3f} (공식체 {r0['공식체']:.3f})   완화: 표본 가중치 / 데이터 보강")
