"""Lesson 22 PyTorch 공통: Fashion-MNIST 텐서 로더와 짧은 학습 루프."""
import numpy as np
import torch, torch.nn as nn, torch.nn.functional as F
from data import load

DEV = "cuda" if torch.cuda.is_available() else "cpu"


def fashion():
    (xtr, ytr), (xte, yte) = load()
    t = torch.as_tensor
    return t(xtr).unsqueeze(1), t(ytr), t(xte).unsqueeze(1), t(yte)          # (N,1,28,28)


def fit(model, x, y, epochs=3, lr=1e-3, batch=128, seed=0):
    g = torch.Generator().manual_seed(seed)
    model.to(DEV).train()
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    for _ in range(epochs):
        for i in torch.randperm(len(x), generator=g).split(batch):
            loss = F.cross_entropy(model(x[i].to(DEV)), y[i].to(DEV))
            opt.zero_grad(); loss.backward(); opt.step()
    return model.eval()


@torch.no_grad()
def accuracy(model, x, y):
    model.eval()
    return float(torch.cat([model(b.to(DEV)).argmax(1).cpu() for b in x.split(2000)]).eq(y).float().mean())


def n_params(m):
    return sum(p.numel() for p in m.parameters())
