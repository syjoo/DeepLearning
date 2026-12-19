"""Lesson 20 PyTorch 공통: 원본(Listing 20.6)의 CNN 과 짧은 학습 루프."""
import numpy as np
import torch, torch.nn as nn, torch.nn.functional as F
from data import load

DEV = "cuda" if torch.cuda.is_available() else "cpu"


class Net(nn.Module):
    """Listing 20.6 그대로: Conv(1→16) → ReLU → Flatten → Linear(16·28·28 → 10)."""
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.Flatten(), nn.Linear(16 * 28 * 28, 10))

    def forward(self, x):
        return self.net(x)


def data():
    (xtr, ytr), (xte, yte) = load()
    t = lambda a: torch.as_tensor(a)
    return t(xtr).unsqueeze(1), t(ytr), t(xte).unsqueeze(1), t(yte)        # (N,1,28,28), CPU 텐서


def train(model, x, y, epochs=3, lr=1e-3, batch=128, seed=0):
    g = torch.Generator().manual_seed(seed)
    model.to(DEV).train()
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    for _ in range(epochs):
        for i in torch.randperm(len(x), generator=g).split(batch):
            loss = F.cross_entropy(model(x[i].to(DEV)), y[i].to(DEV))
            opt.zero_grad(); loss.backward(); opt.step()
    return model.cpu().eval()


@torch.no_grad()
def acc(model, x, y):
    model.eval()
    return float(torch.cat([model(b).argmax(1) for b in x.split(2000)]).eq(y).float().mean())
