"""실습 문제 5개 솔루션. 실행: python practice_solutions.py"""
import numpy as np
import torch, torch.nn as nn
from torch_common import make, freeze, n_trainable

# 문제 1. 파라미터 수: fc(512→10) 가 가중치 512×10 + 편향 10 개인가? 전체의 몇 %인가?
m = make(False)
head, total = 512 * 10 + 10, sum(p.numel() for p in m.parameters())
print(f"문제 1: 머리 {head:,} / 전체 {total:,} = {head / total:.3%}")
assert head == 5130 and total == 11_181_642

# 문제 2. 식 (19.1): θ=2.0, ∇L=0.5 일 때 η=0.1 (머리), η=0.001 (몸통) 한 걸음 뒤 값은?
theta, g = 2.0, 0.5
print("문제 2:", theta - 0.1 * g, theta - 0.001 * g)
assert (theta - 0.1 * g, theta - 0.001 * g) == (1.95, 1.9995)

# 문제 3. layer4 와 fc 만 학습할 때 학습 파라미터 수는? (step4 의 8,398,858 과 같은가)
freeze(m, ("conv1", "bn1", "layer1", "layer2", "layer3"))
print("문제 3:", f"{n_trainable(m):,}")
assert n_trainable(m) == 8_398_858

# 문제 4. 얼렸는데 BatchNorm 통계가 바뀐다: BatchNorm1d 로 확인하고, eval() 로 막기
bn = nn.BatchNorm1d(3); [p.requires_grad_(False) for p in bn.parameters()]
bn.train(); bn(torch.randn(32, 3) + 5)
print("문제 4: train 모드 running_mean", bn.running_mean.numpy().round(2))
assert bn.running_mean.abs().min() > 0.1                      # 파라미터는 얼려도 통계(버퍼)는 갱신됨
before = bn.running_mean.clone(); bn.eval(); bn(torch.randn(32, 3) + 5)
assert torch.equal(before, bn.running_mean)                    # eval() 이면 고정

# 문제 5. 1채널 그림을 3채널로 복제하는 대신, conv1 가중치의 세 채널을 합쳐 1채널 conv 로 바꾸면 출력이 같음을 보여라
w = make(True).conv1.weight.detach().cpu()                         # (64,3,7,7)
x1 = torch.rand(2, 1, 32, 32)
y3 = nn.functional.conv2d(x1.repeat(1, 3, 1, 1), w, stride=2, padding=3)
y1 = nn.functional.conv2d(x1, w.sum(1, keepdim=True), stride=2, padding=3)
print("문제 5: 최대 차이", float((y3 - y1).abs().max()))
assert torch.allclose(y3, y1, atol=1e-5)
