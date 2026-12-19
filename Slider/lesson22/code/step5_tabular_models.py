"""Step 5 (표 데이터, 앙상블 vs MLP): 같은 데이터에서 XGBoost, PyTorch MLP, 로지스틱 회귀를 비교하고 설명한다."""
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
import xgboost as xgb
from tabular import *
from step4_tabular_numpy import prep, fit_logreg, med, Xtr, ytr, Xva, yva, Xte, yte

res = {}


def report(name, sv, st):
    t = best_threshold(yva, sv); p, r, f = prf(yte, (st >= t).astype(int))
    res[name] = average_precision(yte, st)
    print(f"{name:<22} 시험 AP {res[name]:.3f}  정밀도 {p:.2f} 재현율 {r:.2f} F1 {f:.2f}")


print("\n== 모델 비교 (같은 학습/검증/시험 분할) ==")
Ftr, Fva, Fte = (prep(a, med) for a in (Xtr, Xva, Xte))
w, b = fit_logreg(Ftr, ytr)
sig = lambda z: 1 / (1 + np.exp(-z))
report("로지스틱 회귀(NumPy)", sig(Fva @ w + b), sig(Fte @ w + b))

# XGBoost: 결측(NaN)을 그대로 받는다. 표준화·원-핫이 필요 없다
gb = xgb.XGBClassifier(n_estimators=300, max_depth=4, learning_rate=0.05, subsample=0.8, eval_metric="aucpr", random_state=0, n_jobs=4)
gb.fit(Xtr, ytr, eval_set=[(Xva, yva)], verbose=False)
report("XGBoost", gb.predict_proba(Xva)[:, 1], gb.predict_proba(Xte)[:, 1])

# MLP: 결측 채우기 + 원-핫 필요. 학습 데이터로 표준화
mu, sd = Ftr.mean(0), Ftr.std(0) + 1e-6
t = lambda a: torch.as_tensor(((a - mu) / sd), dtype=torch.float32)
torch.manual_seed(0)
net = nn.Sequential(nn.Linear(Ftr.shape[1], 64), nn.ReLU(), nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 1))
opt = torch.optim.Adam(net.parameters(), 1e-3)
Xt, yt = t(Ftr), torch.as_tensor(ytr, dtype=torch.float32)
best, state = -1, None
for ep in range(40):
    net.train()
    for i in torch.randperm(len(Xt)).split(256):
        loss = F.binary_cross_entropy_with_logits(net(Xt[i]).squeeze(1), yt[i]); opt.zero_grad(); loss.backward(); opt.step()
    net.eval()
    with torch.no_grad():
        ap = average_precision(yva, net(t(Fva)).squeeze(1).numpy())          # 검증 AP 가 가장 좋은 에폭을 고른다 (시험 데이터를 보지 않는다)
    if ap > best: best, state = ap, {k: v.clone() for k, v in net.state_dict().items()}
net.load_state_dict(state); net.eval()
with torch.no_grad():
    report("MLP(PyTorch)", net(t(Fva)).squeeze(1).numpy(), net(t(Fte)).squeeze(1).numpy())

print("\n== permutation importance (XGBoost, 시험 데이터) ==")
base, imp = permutation_importance(lambda Z: gb.predict_proba(Z)[:, 1], Xte, yte, average_precision)
print(f"기준 AP {base:.3f}")
for j in np.argsort(imp)[::-1]:
    print(f"  {COLS[j]:<9} AP 하락 {imp[j]:+.4f}")
print("\n※ 합성 데이터의 결과다. '조건 조합' 규칙으로 만들었으므로 실제 데이터에서도 같은 순위가 나온다고 말할 수 없다.")
