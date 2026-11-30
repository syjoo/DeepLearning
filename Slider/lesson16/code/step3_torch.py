"""Step 3. 같은 문제를 PyTorch 로 (교재 Listing 16.1 을 최신 방식으로 정리).
실행: python step3_torch.py            (GPU 가 있으면 자동으로 사용)
      python step3_torch.py --cpu      (다른 프레임워크와 CPU 끼리 비교할 때)
"""
import sys, time
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset
from data import load


class Net(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(nn.Flatten(), nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10))

    def forward(self, x):
        return self.net(x)                          # 점수(logits). softmax 는 손실 함수 안에서


def loaders(batch=64):
    (xtr, ytr), (xte, yte) = load()                 # 세 프레임워크가 같은 NumPy 배열을 쓴다
    to = lambda x, y: TensorDataset(torch.from_numpy(x), torch.from_numpy(y))
    return DataLoader(to(xtr, ytr), batch_size=batch, shuffle=True), DataLoader(to(xte, yte), batch_size=1000)


def train(model, loader, device, epochs=5, log=True):
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    loss_fn = nn.CrossEntropyLoss()
    history = []
    for ep in range(epochs):
        model.train()                               # 학습 모드(Dropout/BatchNorm 이 있으면 중요)
        total, n, t0 = 0.0, 0, time.time()
        for x, y in loader:
            x, y = x.to(device), y.to(device)       # 데이터를 모델이 있는 장치로
            loss = loss_fn(model(x), y)             # ① 순전파 + ② 손실
            opt.zero_grad()                         # ③ 이전 기울기 지우기
            loss.backward()                         # ④ 역전파
            opt.step()                              # ⑤ 갱신
            total += loss.item() * len(y); n += len(y)
        history.append(total / n)
        if log:
            print(f"Epoch {ep + 1}  loss {history[-1]:.4f}  ({time.time() - t0:.1f}s)")
    return history


@torch.inference_mode()                             # 기울기 기록을 끈다(no_grad 보다 더 가볍게)
def evaluate(model, loader, device):
    model.eval()
    correct = total = 0
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        correct += (model(x).argmax(1) == y).sum().item()   # 옛 .data 대신 argmax
        total += len(y)
    return correct / total


if __name__ == "__main__":
    device = "cpu" if "--cpu" in sys.argv or not torch.cuda.is_available() else "cuda"
    torch.manual_seed(0)
    print("torch", torch.__version__, "| device:", device)
    tr, te = loaders()
    model = Net().to(device)
    print("파라미터 수:", sum(p.numel() for p in model.parameters()))
    t0 = time.time()
    hist = train(model, tr, device)
    sec = time.time() - t0
    acc = evaluate(model, te, device)
    print(f"테스트 정확도 {acc * 100:.2f}%   (학습 {sec:.1f}s)")
    assert acc > 0.85
    np.save(f"_torch_{device}.npy", {"hist": hist, "acc": acc, "sec": sec, "ver": torch.__version__})
    torch.save(model.state_dict(), "_torch.pt")
