"""Lesson 19 공통: 층 3개짜리 NumPy MLP (784→128→64→K). 층별로 '얼리기'와 '학습률'을 따로 줄 수 있는 Adam.
층 이름: 1,2 = 몸통(base, 일반적인 특징), 3 = 머리(head, 과제 전용 분류기).
"""
import numpy as np
from data import load
from mlp_numpy import loss_fn

SIZES = [784, 128, 64]


def init(k, seed=0, sizes=SIZES):
    """몸통 W1,W2 와 머리 W3 (출력 k 개). 범위는 nn.Linear 기본값과 같다."""
    rng = np.random.default_rng(seed)
    u = lambda n, shape: (rng.uniform(-1, 1, shape) / np.sqrt(n)).astype(np.float32)
    dims = sizes + [k]
    p = {}
    for i in range(len(dims) - 1):
        p[f"W{i+1}"], p[f"b{i+1}"] = u(dims[i], (dims[i], dims[i + 1])), u(dims[i], dims[i + 1])
    return p


def new_head(p, k, seed=1):
    """머리(마지막 층)만 새로 만든다 = model.fc = nn.Linear(...). 몸통은 그대로 복사."""
    q = {n: v.copy() for n, v in p.items()}
    q.update({n: v for n, v in init(k, seed).items() if n in ("W3", "b3")})
    return q


def forward(p, x):
    a = x.reshape(len(x), -1)
    z1 = a @ p["W1"] + p["b1"]; h1 = np.maximum(z1, 0)
    z2 = h1 @ p["W2"] + p["b2"]; h2 = np.maximum(z2, 0)
    return h2 @ p["W3"] + p["b3"], (a, z1, h1, z2, h2)


def features(p, x):
    """머리 바로 앞 64차원 특징 (특징 추출기로 쓸 때의 출력)."""
    return forward(p, x)[1][4]


def backward(p, c, g):
    a, z1, h1, z2, h2 = c
    gz2 = (g @ p["W3"].T) * (z2 > 0)
    gz1 = (gz2 @ p["W2"].T) * (z1 > 0)
    return {"W3": h2.T @ g, "b3": g.sum(0), "W2": h1.T @ gz2, "b2": gz2.sum(0), "W1": a.T @ gz1, "b1": gz1.sum(0)}


class Adam:
    """frozen: 갱신하지 않을 이름들, lr: 이름 → 학습률 (층별 학습률)."""
    def __init__(self, p, lr=1e-3, frozen=(), lrs=None, b1=0.9, b2=0.999, eps=1e-8):
        self.b1, self.b2, self.eps, self.t = b1, b2, eps, 0
        self.lr = {k: (lrs or {}).get(k[1:], lr) for k in p}            # "W1"/"b1" → 층 번호 "1"
        self.frozen = {k for k in p if k[1:] in frozen}
        self.m = {k: np.zeros_like(v) for k, v in p.items()}
        self.v = {k: np.zeros_like(v) for k, v in p.items()}

    def step(self, p, g):
        self.t += 1
        for k in p:
            if k in self.frozen:
                continue                                                  # 얼린 층: 기울기를 받아도 안 바꾼다
            self.m[k] = self.b1 * self.m[k] + (1 - self.b1) * g[k]
            self.v[k] = self.b2 * self.v[k] + (1 - self.b2) * g[k] ** 2
            p[k] -= self.lr[k] * (self.m[k] / (1 - self.b1 ** self.t)) / (np.sqrt(self.v[k] / (1 - self.b2 ** self.t)) + self.eps)


def fit(p, x, y, epochs=5, batch=64, seed=0, **opt_kw):
    opt, rng = Adam(p, **opt_kw), np.random.default_rng(seed)
    for _ in range(epochs):
        order = rng.permutation(len(x))
        for i in range(0, len(x), batch):
            j = order[i:i + batch]
            s, c = forward(p, x[j])
            opt.step(p, backward(p, c, loss_fn(s, y[j])[1]))
    return p


def acc(p, x, y):
    return float((forward(p, x)[0].argmax(1) == y).mean())


def noisy(x, sigma=0.5, seed=123):
    """목표 과제용 '도메인 이동': 같은 옷 그림에 잡음을 얹는다 (사전 학습 때 본 적 없는 사진 환경)."""
    rng = np.random.default_rng(seed)
    return np.clip(x + rng.normal(0, sigma, x.shape), 0, 1).astype(np.float32)


def subset(x, y, classes, per_class=None, seed=0):
    """classes 만 골라 라벨을 0..k-1 로 다시 매긴다. per_class 가 있으면 클래스마다 그만큼만(적은 데이터)."""
    rng = np.random.default_rng(seed)
    idx = []
    for c in classes:
        i = np.flatnonzero(y == c)
        idx.append(rng.permutation(i)[:per_class] if per_class else i)
    idx = np.concatenate(idx)
    remap = {c: i for i, c in enumerate(classes)}
    return x[idx], np.array([remap[v] for v in y[idx]])
