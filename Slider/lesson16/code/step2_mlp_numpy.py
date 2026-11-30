"""Step 2. NumPy 만으로 Fashion-MNIST 분류기: 프레임워크가 '대신 해 주는 일'을 전부 손으로 쓴다.
구조: Flatten → Linear(784,128) → ReLU → Linear(128,10),  손실: 교차 엔트로피,  최적화: Adam
실행: python step2_mlp_numpy.py     (CPU 로 수십 초)
"""
import time
import numpy as np
from data import load


def init(seed=0, hidden=128):
    """PyTorch nn.Linear 기본값과 같은 범위: 균등분포 ±1/√(입력 수)."""
    rng = np.random.default_rng(seed)
    u = lambda n_in, shape: rng.uniform(-1, 1, shape).astype(np.float32) / np.float32(np.sqrt(n_in))
    return {"W1": u(784, (784, hidden)), "b1": u(784, hidden),
            "W2": u(hidden, (hidden, 10)), "b2": u(hidden, 10)}


def forward(p, x):
    """x: (B, 28, 28) → 점수(logits) (B, 10). 중간값은 역전파에 쓰려고 함께 돌려준다."""
    a = x.reshape(len(x), -1)                       # ① Flatten: 28x28 그림을 784칸 한 줄로
    z = a @ p["W1"] + p["b1"]                       # ② 첫 번째 Linear
    h = np.maximum(z, 0)                            # ③ ReLU: 음수는 0
    s = h @ p["W2"] + p["b2"]                       # ④ 두 번째 Linear → 클래스별 점수 10개
    return s, (a, z, h)


def loss_fn(s, y):
    """점수에서 바로 교차 엔트로피(= from_logits=True / CrossEntropyLoss). 돌려주는 g 는 dL/ds."""
    s = s - s.max(axis=1, keepdims=True)            # 가장 큰 값을 빼서 exp 넘침 방지(결과는 같음)
    logp = s - np.log(np.exp(s).sum(axis=1, keepdims=True))
    n = len(y)
    loss = -logp[np.arange(n), y].mean()
    g = np.exp(logp)                                # softmax 확률
    g[np.arange(n), y] -= 1                         # 확률 − 정답(원-핫)
    return loss, g / n


def backward(p, cache, g):
    """연쇄 법칙을 출력 → 입력 순서로. loss.backward() 가 자동으로 하는 일."""
    a, z, h = cache
    gh = g @ p["W2"].T                              # h 까지 전달
    gz = gh * (z > 0)                               # ReLU: 켜진 칸만 통과
    return {"W2": h.T @ g, "b2": g.sum(0), "W1": a.T @ gz, "b1": gz.sum(0)}


class Adam:
    """torch.optim.Adam / Keras 'adam' 이 하는 일."""
    def __init__(self, p, lr=1e-3, b1=0.9, b2=0.999, eps=1e-8):
        self.lr, self.b1, self.b2, self.eps, self.t = lr, b1, b2, eps, 0
        self.m = {k: np.zeros_like(v) for k, v in p.items()}
        self.v = {k: np.zeros_like(v) for k, v in p.items()}

    def step(self, p, g):
        self.t += 1
        for k in p:
            self.m[k] = self.b1 * self.m[k] + (1 - self.b1) * g[k]          # 기울기의 이동 평균
            self.v[k] = self.b2 * self.v[k] + (1 - self.b2) * g[k] ** 2     # 제곱의 이동 평균
            mh = self.m[k] / (1 - self.b1 ** self.t)                        # 편향 보정
            vh = self.v[k] / (1 - self.b2 ** self.t)
            p[k] -= self.lr * mh / (np.sqrt(vh) + self.eps)


def fit(p, x, y, epochs=5, batch=64, seed=0, log=True):
    """Keras model.fit() 의 속 모습: 섞기 → 묶음 → 순전파 → 손실 → 역전파 → 갱신."""
    opt, rng, history = Adam(p), np.random.default_rng(seed), []
    for ep in range(epochs):
        order, total, t0 = rng.permutation(len(x)), 0.0, time.time()
        for i in range(0, len(x), batch):
            j = order[i:i + batch]
            s, cache = forward(p, x[j])
            loss, g = loss_fn(s, y[j])
            opt.step(p, backward(p, cache, g))
            total += loss * len(j)                  # 마지막 작은 묶음도 공정하게: 표본 수로 가중
        history.append(total / len(x))
        if log:
            print(f"Epoch {ep + 1}  loss {history[-1]:.4f}  ({time.time() - t0:.1f}s)")
    return history


def evaluate(p, x, y):
    return float((forward(p, x)[0].argmax(1) == y).mean())


def grad_check(eps=1e-5, tries=5):
    """수치 미분과 손으로 쓴 역전파가 같은지 확인 (float64)."""
    rng = np.random.default_rng(1)
    p = {k: v.astype(np.float64) for k, v in init(hidden=8).items()}
    x, y = rng.random((4, 28, 28)), rng.integers(0, 10, 4)
    s, c = forward(p, x)
    g = backward(p, c, loss_fn(s, y)[1])
    worst = 0.0
    for k in p:
        top = np.argsort(np.abs(g[k]).ravel())[-tries:]             # 기울기가 큰 칸을 검사
        for f in top:
            idx = np.unravel_index(f, p[k].shape)
            old = p[k][idx]
            p[k][idx] = old + eps; hi = loss_fn(forward(p, x)[0], y)[0]
            p[k][idx] = old - eps; lo = loss_fn(forward(p, x)[0], y)[0]
            p[k][idx] = old
            num = (hi - lo) / (2 * eps)
            worst = max(worst, abs(num - g[k][idx]) / (abs(num) + abs(g[k][idx]) + 1e-12))
    return worst


if __name__ == "__main__":
    err = grad_check()
    print(f"그래디언트 검사 상대오차 최대 {err:.2e}")
    assert err < 1e-5
    (xtr, ytr), (xte, yte) = load()
    p = init()
    print("파라미터 수:", sum(v.size for v in p.values()))
    t0 = time.time()
    hist = fit(p, xtr, ytr)
    sec = time.time() - t0
    acc = evaluate(p, xte, yte)
    print(f"테스트 정확도 {acc * 100:.2f}%   (학습 {sec:.1f}s)")
    assert acc > 0.85 and hist[-1] < hist[0]
    np.save("_numpy.npy", {"hist": hist, "acc": acc, "sec": sec, "p": p, "gradcheck": err})
