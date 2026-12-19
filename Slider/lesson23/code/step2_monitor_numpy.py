"""Step 2 (NumPy): 검증을 넘어 감시로 — 정확도·커버리지·입력 변화·PSI, 그리고 경보."""
import numpy as np
from common import *

THR = 0.7                                         # 이 확신도 이상일 때만 '자동 답변'
Xtr, ytr, _ = make_emails(4000, 1)
W, b = fit(Xtr, ytr, epochs=300)
Pb = predict_proba(W, b, make_emails(2000, 7)[0])  # 기준(baseline) 주간의 확신도 분포
conf_base = Pb.max(1)
edges = np.quantile(conf_base, np.linspace(0, 1, 11)); edges[0], edges[-1] = 0, 1.0001


def psi(base, new, edges):
    """Population Stability Index: 두 분포가 얼마나 달라졌나. 0.1 미만 안정, 0.25 이상 큰 변화(관례)."""
    p = np.histogram(base, edges)[0] / len(base) + 1e-4
    q = np.histogram(new, edges)[0] / len(new) + 1e-4
    return float(((q - p) * np.log(q / p)).sum())


print(f"{'주':<4}{'정확도':>7}{'커버리지':>8}{'OOV율':>8}{'PSI':>7}  경보")
weeks = [0, 0, 0.05, 0.15, 0.3, 0.5]               # 주마다 '새 단어' 비율이 늘어난다
first = {}
for w, o in enumerate(weeks, 1):
    X, y, _ = make_emails(800, 100 + w, oov_rate=o)
    P = predict_proba(W, b, X); c = P.max(1)
    acc, cov = accuracy(P, y), float((c >= THR).mean())
    oov = float(X[:, OOV].sum() / X.sum()); p = psi(conf_base, c, edges)
    alerts = []
    if oov > 0.05: alerts.append("입력(OOV)")            # 정답 라벨 없이도 볼 수 있다
    if p > 0.25: alerts.append("PSI")                      # 라벨 없이
    if cov < 0.8 * float((conf_base >= THR).mean()): alerts.append("커버리지")
    if acc < 0.95: alerts.append("정확도")                 # 정답 라벨이 늦게 도착한다
    for a in alerts: first.setdefault(a, w)
    print(f"{w:<4}{acc:>7.3f}{cov:>8.3f}{oov:>8.3f}{p:>7.2f}  {', '.join(alerts) or '-'}")
print("\n처음 울린 주:", first)
print("→ 입력 단계의 신호(OOV율)는 정확도보다 한 주 먼저, PSI·커버리지는 같은 주에 울렸다. 앞의 셋은 정답 라벨 없이 볼 수 있고, 정확도는 사람이 라벨을 달아야 알 수 있어 현실에서는 더 늦게 온다")
