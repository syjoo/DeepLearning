"""실습 문제 5개 솔루션 (NumPy). 실행: python practice_solutions.py   (5번은 학습 3번이라 1분 안팎)"""
import numpy as np
from data import load
from step2_mlp_numpy import init, fit, evaluate, loss_fn

# 문제 1. 파라미터 수 --------------------------------------------------------
count = lambda h: (784 * h + h) + (h * 10 + 10)
print("문제 1:", count(128), count(256))
assert count(128) == 101770 and count(256) == 203530
assert sum(v.size for v in init(hidden=256).values()) == count(256)

# 문제 2. Keras 가중치 → PyTorch --------------------------------------------
rng = np.random.default_rng(0)
x, kernel, bias = rng.random((5, 4)), rng.random((4, 3)), rng.random(3)     # Keras: kernel (입력, 출력)
torch_weight = kernel.T                                                     # PyTorch: weight (출력, 입력)
assert torch_weight.shape == (3, 4)
assert np.allclose(x @ kernel + bias, x @ torch_weight.T + bias)
print("문제 2: weight 모양", torch_weight.shape, "✔")

# 문제 3. logits 손실과 '이중 softmax' --------------------------------------
softmax = lambda s: np.exp(s) / np.exp(s).sum(-1, keepdims=True)
s, y = np.array([[2.0, 1.0, 0.0]]), np.array([0])
right = loss_fn(s, y)[0]
wrong = loss_fn(softmax(s), y)[0]                                           # softmax 한 값을 또 넣음
print(f"문제 3: p={np.round(softmax(s)[0], 3)}  올바른 손실 {right:.4f}  이중 softmax {wrong:.4f}")
assert np.isclose(right, 0.4076, atol=1e-4) and np.isclose(wrong, 0.7972, atol=1e-3)

# 문제 4. zero_grad 를 빼먹으면 ----------------------------------------------
def train(zero):
    w, grad, hist = 1.0, 0.0, []
    for _ in range(3):
        if zero:
            grad = 0.0
        grad += 2 * w                                                       # L = w², backward 는 '더한다'
        w -= 0.1 * grad
        hist.append(round(w, 4))
    return hist

print("문제 4: 정상", train(True), " 누락", train(False))
assert train(True) == [0.8, 0.64, 0.512] and train(False) == [0.8, 0.44, -0.008]

# 문제 5. 시드만 바꿔도 정확도는 흔들린다 --------------------------------------
(xtr, ytr), (xte, yte) = load()
accs = []
for seed in range(3):
    p = init(seed)
    fit(p, xtr, ytr, seed=seed, log=False)
    accs.append(evaluate(p, xte, yte))
    print(f"문제 5: seed {seed}  정확도 {accs[-1] * 100:.2f}%")
print(f"문제 5: 최대−최소 = {(max(accs) - min(accs)) * 100:.2f}%p")
assert min(accs) > 0.85
np.save("_seeds.npy", np.array(accs))
print("모든 풀이가 맞습니다 ✔")
