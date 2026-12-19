"""Step 2 (비전, PyTorch): 같은 데이터, 같은 학습 → MLP 와 CNN 은 '픽셀을 섞는 것'에 다르게 반응한다."""
import numpy as np, torch, torch.nn as nn
from torch_common import fashion, fit, accuracy, n_params

xtr, ytr, xte, yte = fashion()
perm = torch.as_tensor(np.random.default_rng(1).permutation(784))
shuf = lambda a: a.reshape(len(a), -1)[:, perm].reshape(-1, 1, 28, 28)


def mlp():
    return nn.Sequential(nn.Flatten(), nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10))


def cnn():                                           # Conv → ReLU → Pool 을 두 번, 그다음 Linear
    return nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
                         nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
                         nn.Flatten(), nn.Linear(32 * 7 * 7, 10))


print(f"{'모델':<6}{'파라미터':>10}{'원래 그림':>12}{'픽셀 섞은 그림':>16}")
for name, make in [("MLP", mlp), ("CNN", cnn)]:
    row = []
    for f in (lambda a: a, shuf):
        torch.manual_seed(0)
        m = fit(make(), f(xtr), ytr, epochs=3)
        row.append(accuracy(m, f(xte), yte))
    print(f"{name:<6}{n_params(make()):>10,}{row[0]:>12.4f}{row[1]:>16.4f}")
print("→ CNN 은 '이웃 픽셀은 관련이 있다'는 가정(지역성)을 쓰므로 섞으면 이점이 사라진다. MLP 는 처음부터 쓰지 않아 변화가 없다")
