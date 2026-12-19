"""Lesson 19 PyTorch 공통: Fashion-MNIST 를 ResNet18(ImageNet 사전 학습)에 맞게 바꾸고, 학습·평가 루프를 제공한다."""
import numpy as np
import torch, torch.nn as nn, torch.nn.functional as F
from torchvision.models import resnet18, ResNet18_Weights
from data import load

DEV = "cuda" if torch.cuda.is_available() else "cpu"
MEAN = torch.tensor([0.485, 0.456, 0.406], device=DEV).view(1, 3, 1, 1)      # ImageNet 평균·표준편차 (사전 학습 때와 같은 값)
STD = torch.tensor([0.229, 0.224, 0.225], device=DEV).view(1, 3, 1, 1)


def prep(x, size=64):
    """(B,28,28) 0~1 → (B,3,size,size) ImageNet 정규화. 1채널→3채널 복제, 크기 키우기, 정규화 세 단계가 원본 코드에서 빠져 있다."""
    x = torch.as_tensor(x, device=DEV).unsqueeze(1).repeat(1, 3, 1, 1)
    x = F.interpolate(x, size=size, mode="bilinear", align_corners=False)
    return (x - MEAN) / STD


def data(n_train=2000, seed=0):
    """클래스마다 n_train/10 장만 쓰는 '적은 데이터' 설정. 시험은 10000장 전부."""
    (xtr, ytr), (xte, yte) = load()
    rng = np.random.default_rng(seed)
    idx = np.concatenate([rng.permutation(np.flatnonzero(ytr == c))[: n_train // 10] for c in range(10)])
    t = lambda v: torch.as_tensor(v, device=DEV)
    return prep(xtr[idx]), t(ytr[idx]), prep(xte), t(yte)


def make(pretrained=True, seed=0):
    torch.manual_seed(seed)
    m = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1 if pretrained else None)
    m.fc = nn.Linear(512, 10)                                  # 머리 교체: 새 층은 항상 requires_grad=True
    return m.to(DEV)


def freeze(m, upto):
    """upto 에 든 이름의 하위 모듈은 얼린다. 'all' 이면 fc 만 빼고 전부."""
    for n, p in m.named_parameters():
        p.requires_grad = n.startswith("fc") or not (upto == "all" or n.split(".")[0] in upto)


def n_trainable(m):
    return sum(p.numel() for p in m.parameters() if p.requires_grad)


def train(m, x, y, params, epochs=5, batch=64, seed=0, bn_eval=False):
    """params: 옵티마이저에 줄 파라미터(그룹). bn_eval=True 이면 train 모드에서도 BatchNorm 은 eval(통계 고정)."""
    opt = torch.optim.Adam(params)
    g = torch.Generator(device="cpu").manual_seed(seed)
    for _ in range(epochs):
        m.train()
        if bn_eval:
            [mod.eval() for mod in m.modules() if isinstance(mod, nn.BatchNorm2d)]
        for i in torch.randperm(len(x), generator=g).to(DEV).split(batch):
            loss = F.cross_entropy(m(x[i]), y[i])
            opt.zero_grad(); loss.backward(); opt.step()
    return m


@torch.no_grad()
def acc(m, x, y):
    m.eval()
    return float(torch.cat([m(b).argmax(1) for b in x.split(500)]).eq(y).float().mean())
