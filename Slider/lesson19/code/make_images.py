"""슬라이드 그림. step2, step3, step4, step6 을 먼저 실행한 뒤: python make_images.py"""
import os
import numpy as np
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt

plt.rcParams.update({"font.family": "Malgun Gothic", "axes.unicode_minus": False, "axes.spines.top": False, "axes.spines.right": False, "font.size": 11})
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images")
def save(fig, n): fig.tight_layout(); fig.savefig(os.path.join(OUT, n), dpi=200, facecolor="white"); plt.close(fig)
ld = lambda n: np.load(n, allow_pickle=True).item()
TEAL, ORG, PUR, GRN, RED, GRY = "#0E7490", "#C2410C", "#6D28D9", "#15803D", "#B91C1C", "#9AA5AD"

# 1) ResNet18 conv1 필터 64개 (ImageNet 사전 학습): 가장자리·색 얼룩 (11 x 3.0 in)
from torchvision.models import resnet18, ResNet18_Weights
w = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1).conv1.weight.detach().numpy()        # (64,3,7,7)
fig, ax = plt.subplots(4, 16, figsize=(11, 3.0))
for i, a in enumerate(ax.ravel()):
    f = w[i].transpose(1, 2, 0); f = (f - f.min()) / (f.max() - f.min())
    a.imshow(f, interpolation="nearest"); a.axis("off")
save(fig, "filters.png")

# 2) 두 환경에서 네 전략 (11 x 3.4 in)
r = ld("_strategies.npy"); kinds = ["처음부터", "특징 추출", "부분 미세조정", "전체 미세조정"]; cols = [GRY, TEAL, PUR, ORG]
fig, ax = plt.subplots(1, 2, figsize=(11, 3.4), sharey=True)
for a, (title, v) in zip(ax, r.items()):
    m = [v[k][0] * 100 for k in kinds]; s = [v[k][1] * 100 for k in kinds]
    a.bar(range(4), m, yerr=s, color=cols, capsize=3)
    for i, t in enumerate(m): a.text(i, t + 1.5, f"{t:.1f}", ha="center", fontsize=10)
    a.set_xticks(range(4)); a.set_xticklabels([k.replace(" ", "\n") for k in kinds], fontsize=9); a.set_title(title, fontsize=11); a.set_ylim(50, 92)
ax[0].set_ylabel("목표 과제 시험 정확도 (%)")
save(fig, "strategies.png")

# 3) 학습률과 망각 (5.4 x 3.4 in)
f = ld("_forgetting.npy"); names = ["η=1e-4", "η=1e-3", "η=1e-2", "층별: 몸통 1e-4 · 머리 1e-3"]; lab = ["1e-4", "1e-3", "1e-2", "층별\n(1e-4/1e-3)"]
fig, ax = plt.subplots(figsize=(5.4, 3.4))
x = np.arange(4)
ax.bar(x - 0.2, [f[n][0] * 100 for n in names], 0.4, color=TEAL, label="목표 정확도 (잡음 사진)")
ax.bar(x + 0.2, [f[n][1] * 100 for n in names], 0.4, color=ORG, label="원천 정확도 (망각 척도)")
for i, n in enumerate(names): ax.text(i + 0.2, f[n][1] * 100 + 1, f"{f[n][1]*100:.0f}", ha="center", fontsize=9)
ax.set_xticks(x); ax.set_xticklabels(lab, fontsize=9); ax.set_xlabel("전체 미세조정의 학습률 η"); ax.set_ylim(40, 100); ax.legend(frameon=False, fontsize=8, loc="upper right")
save(fig, "forgetting.png")

# 4) ResNet18 · Fashion-MNIST 2000장 (5.4 x 3.4 in)
q = ld("_resnet.npy"); ks = list(q)
fig, ax = plt.subplots(figsize=(5.4, 3.4))
ax.bar(range(4), [q[k][0] * 100 for k in ks], color=[GRY, TEAL, PUR, ORG])
for i, k in enumerate(ks): ax.text(i, q[k][0] * 100 + 1, f"{q[k][0]*100:.1f}", ha="center", fontsize=10)
ax.set_xticks(range(4)); ax.set_xticklabels(["처음부터", "특징\n추출", "부분\n(layer4)", "전체"], fontsize=9); ax.set_ylim(60, 95); ax.set_ylabel("시험 정확도 (%)")
save(fig, "resnet.png")
print("images ok")
