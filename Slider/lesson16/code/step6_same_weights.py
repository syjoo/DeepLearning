"""Step 6. 같은 가중치를 넣으면 세 프레임워크는 같은 답을 낸다 (NumPy ↔ PyTorch ↔ Keras).
설치돼 있는 프레임워크만 비교한다. 실행: python step6_same_weights.py
"""
import numpy as np
from step2_mlp_numpy import init, forward, loss_fn, backward

rng = np.random.default_rng(0)
p = init(seed=0)
x = rng.random((8, 28, 28), dtype=np.float32)
y = rng.integers(0, 10, 8)

s, cache = forward(p, x)
loss, g = loss_fn(s, y)
grads = backward(p, cache, g)
print(f"NumPy   loss {loss:.6f}")

try:
    import torch
    from step3_torch import Net
except ImportError:
    print("PyTorch 없음 — 건너뜀")
else:
    m = Net()
    l1, l2 = m.net[1], m.net[3]
    with torch.no_grad():
        l1.weight.copy_(torch.from_numpy(p["W1"].T))    # PyTorch 는 (출력, 입력) → 전치!
        l1.bias.copy_(torch.from_numpy(p["b1"]))
        l2.weight.copy_(torch.from_numpy(p["W2"].T))
        l2.bias.copy_(torch.from_numpy(p["b2"]))
    out = m(torch.from_numpy(x))
    lt = torch.nn.functional.cross_entropy(out, torch.from_numpy(y))
    lt.backward()
    d_out = np.abs(out.detach().numpy() - s).max()
    d_g = np.abs(l1.weight.grad.numpy().T - grads["W1"]).max()
    print(f"PyTorch loss {lt.item():.6f}   점수 차이 {d_out:.1e}   W1 기울기 차이 {d_g:.1e}")
    assert d_out < 1e-5 and d_g < 1e-6

try:
    import tensorflow as tf
    from step4_keras import make_model
except ImportError:
    print("TensorFlow 없음 — 건너뜀")
else:
    k = make_model()
    k.set_weights([p["W1"], p["b1"], p["W2"], p["b2"]])  # Keras 는 (입력, 출력) → 그대로
    with tf.GradientTape() as tape:
        out = k(x)
        lk = tf.reduce_mean(tf.keras.losses.sparse_categorical_crossentropy(y, out, from_logits=True))
    gk = tape.gradient(lk, k.trainable_variables)
    d_out = np.abs(out.numpy() - s).max()
    d_g = np.abs(gk[0].numpy() - grads["W1"]).max()
    print(f"Keras   loss {float(lk):.6f}   점수 차이 {d_out:.1e}   W1 기울기 차이 {d_g:.1e}")
    assert d_out < 1e-5 and d_g < 1e-6
