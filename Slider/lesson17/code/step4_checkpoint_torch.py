"""Step 4. PyTorch 체크포인트: 모델 + 옵티마이저 + 에폭 + 난수 상태. (교재의 model.pth 한 줄을 보강)
실행: python step4_checkpoint_torch.py      (CPU 로 비교해야 결과가 비트 단위로 같다)
"""
import os
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset
from data import load
from step3_checkpoint_numpy import ckpt_dir, Disconnected


def make_model():
    return nn.Sequential(nn.Flatten(), nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10))


def train(ds, epochs, path=None, resume=False, stop_after=None, device="cpu"):
    torch.manual_seed(0)
    model = make_model().to(device)
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    g = torch.Generator().manual_seed(0)                    # 섞는 순서를 정하는 난수
    loader = DataLoader(ds, batch_size=64, shuffle=True, generator=g)
    start, hist = 0, []
    if resume and path and os.path.exists(path):
        ck = torch.load(path, map_location=device)          # GPU 에서 저장한 것도 CPU 로 열 수 있다
        model.load_state_dict(ck["model"])
        opt.load_state_dict(ck["optimizer"])
        g.set_state(ck["loader_rng"])
        start, hist = ck["epoch"], ck["hist"]
        print(f"  체크포인트 발견 → {start} 에폭 다음부터 이어서")
    loss_fn = nn.CrossEntropyLoss()
    for ep in range(start, epochs):
        model.train()
        total = 0.0
        for x, y in loader:
            x, y = x.to(device), y.to(device)
            loss = loss_fn(model(x), y)
            opt.zero_grad(); loss.backward(); opt.step()
            total += loss.item() * len(y)
        hist.append(total / len(ds))
        print(f"  epoch {ep + 1}  loss {hist[-1]:.4f}")
        if path:
            tmp = path + ".tmp"
            torch.save({"model": model.state_dict(), "optimizer": opt.state_dict(),
                        "loader_rng": g.get_state(), "epoch": ep + 1, "hist": hist}, tmp)
            os.replace(tmp, path)                           # 원자적 저장
        if stop_after and ep + 1 == stop_after:
            raise Disconnected(f"{ep + 1} 에폭 뒤 런타임이 끊겼다!")
    return model, hist


if __name__ == "__main__":
    (xtr, ytr), _ = load()
    ds = TensorDataset(torch.from_numpy(xtr[:20000]), torch.from_numpy(ytr[:20000]))   # 시간 절약: 2만 장
    path = os.path.join(ckpt_dir("ckpt_torch"), "ckpt.pth")
    if os.path.exists(path):
        os.remove(path)
    print("(A) 끊김 없이")
    mA, hA = train(ds, 3)
    print("(B) 1 에폭 뒤 끊김 → 이어서")
    try:
        train(ds, 3, path, stop_after=1)
    except Disconnected as e:
        print("  !!", e)
    mB, hB = train(ds, 3, path, resume=True)
    same = all(torch.equal(a, b) for a, b in zip(mA.state_dict().values(), mB.state_dict().values()))
    print(f"  A 와 B 의 최종 가중치가 같은가? {same}")
    assert same
    ck = torch.load(path)
    print("체크포인트에 든 것:", list(ck.keys()), f"| 크기 {os.path.getsize(path) / 1024:.0f} KB")
