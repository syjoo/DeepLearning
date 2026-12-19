"""Step 7 (시계열, PyTorch): GRU, LSTM, TCN(인과 합성곱)을 같은 조건에서 비교한다. 3개 시드의 평균 ± 표준편차."""
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from timeseries import *

DEV = "cuda" if torch.cuda.is_available() else "cpu"
s = make(); tr, va, te = time_split(s)
(Xtr, Ytr), (Xva, Yva), (Xte, Yte) = windows(tr), windows(va), windows(te)


class Rnn(nn.Module):
    def __init__(self, kind):
        super().__init__()
        self.rnn = getattr(nn, kind)(1, 64, batch_first=True); self.out = nn.Linear(64, H)
    def forward(self, x):                                   # x (B, L) → (B, H)
        o, _ = self.rnn(x.unsqueeze(-1)); return self.out(o[:, -1])      # 마지막 시점의 기억으로 7일을 예측


class Tcn(nn.Module):
    """시간 축 합성곱. 왼쪽만 채워(인과적) 미래를 보지 않는다. dilation 1,2,4 로 넓게 본다 (수용 영역 15일)."""
    def __init__(self):
        super().__init__()
        self.convs = nn.ModuleList([nn.Conv1d(1 if i == 0 else 32, 32, 3, dilation=d) for i, d in enumerate((1, 2, 4))])
        self.out = nn.Linear(32, H)
    def forward(self, x):
        h = x.unsqueeze(1)
        for c in self.convs:
            h = F.relu(c(F.pad(h, (2 * c.dilation[0], 0))))
        return self.out(h[:, :, -1])


def run(make_model, seed, inorm=True, epochs=60):
    torch.manual_seed(seed)
    mu_tr = Xtr.mean(); sd = Xtr.std()
    def prep(X):
        m = X.mean(1, keepdims=True) if inorm else mu_tr                  # 창 평균을 빼면 수준 변화(+10)에 덜 민감
        return torch.as_tensor((X - m) / sd, dtype=torch.float32), m
    xt, mt = prep(Xtr); yt = torch.as_tensor((Ytr - mt) / sd, dtype=torch.float32)
    xv, mv = prep(Xva)
    net = make_model().to(DEV); opt = torch.optim.Adam(net.parameters(), 2e-3)
    best, state = 1e9, None
    for ep in range(epochs):
        net.train()
        for i in torch.randperm(len(xt)).split(64):
            loss = F.l1_loss(net(xt[i].to(DEV)), yt[i].to(DEV)); opt.zero_grad(); loss.backward(); opt.step()
        net.eval()
        with torch.no_grad():
            v = mae(net(xv.to(DEV)).cpu().numpy() * sd + mv, Yva)          # 검증 MAE 가 가장 좋은 에폭을 쓴다
        if v < best: best, state = v, {k: x.clone() for k, x in net.state_dict().items()}
    net.load_state_dict(state); net.eval()
    xs, ms = prep(Xte)
    with torch.no_grad():
        return mae(net(xs.to(DEV)).cpu().numpy() * sd + ms, Yte)


print(f"시험 MAE (마지막 300일, 수준 변화 포함). 기준선: seasonal naive 2.718, 선형 AR 2.543 (Step 6)")
for name, mk, inorm in [("GRU", lambda: Rnn("GRU"), True), ("LSTM", lambda: Rnn("LSTM"), True), ("TCN", Tcn, True),
                        ("GRU (창 평균을 안 뺌)", lambda: Rnn("GRU"), False)]:
    r = [run(mk, sd_, inorm) for sd_ in range(3)]
    print(f"{name:<22}{np.mean(r):.3f} ± {np.std(r):.3f}   (시드별 {', '.join(f'{v:.2f}' for v in r)})")
