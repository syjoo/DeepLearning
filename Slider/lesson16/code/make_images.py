"""슬라이드 그림. step2~5 와 practice_solutions 를 먼저 실행해 _*.npy 를 만든 뒤: python make_images.py"""
import os
import numpy as np
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from data import load, CLASSES

plt.rcParams.update({"font.family": "Malgun Gothic", "axes.unicode_minus": False, "axes.spines.top": False, "axes.spines.right": False, "font.size": 11})
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images")
def save(fig, n): fig.tight_layout(); fig.savefig(os.path.join(OUT, n), dpi=200, facecolor="white"); plt.close(fig)
ld = lambda n: np.load(n, allow_pickle=True).item()

# 1) 클래스별 예시 그림 (10 x 4.4 in)
(x, y), _ = load()
fig, ax = plt.subplots(2, 5, figsize=(10, 4.4))
for c, a in enumerate(ax.ravel()):
    a.imshow(x[np.argmax(y == c)], cmap="gray_r"); a.set_title(f"{c}: {CLASSES[c]}"); a.axis("off")
save(fig, "fashion_samples.png")

# 2) 손실 곡선과 정확도 (11 x 3.6 in)
runs = [("NumPy (CPU)", "_numpy", "#6D28D9", "o-"), ("PyTorch (CPU)", "_torch_cpu", "#C2410C", "s-"),
        ("PyTorch (GPU)", "_torch_cuda", "#15803D", "^--"), ("Keras/TF (CPU)", "_keras", "#0E7490", "D-")]
R = [(n, ld(f + ".npy"), c, m) for n, f, c, m in runs if os.path.exists(f + ".npy")]   # 실행하지 않은 것(GPU 등)은 건너뜀
fig, ax = plt.subplots(1, 2, figsize=(11, 3.6), gridspec_kw={"width_ratios": [1.3, 1]})
for n, r, c, m in R:
    ax[0].plot(range(1, 6), r["hist"], m, color=c, label=n)
ax[0].set_xticks(range(1, 6)); ax[0].set_xlabel("에폭"); ax[0].set_ylabel("훈련 손실"); ax[0].legend(frameon=False)
seeds = np.load("_seeds.npy") * 100
ax[1].axvspan(seeds.min(), seeds.max(), color="#E5E7EB", label="NumPy 시드 3개의 범위")
for i, (n, r, c, _) in enumerate(R):
    ax[1].plot(r["acc"] * 100, i, "o", color=c, ms=10); ax[1].text(r["acc"] * 100, i - 0.3, f"{r['acc'] * 100:.2f}%", ha="center", fontsize=9)
ax[1].set_yticks(range(len(R))); ax[1].set_yticklabels([n for n, *_ in R]); ax[1].set_ylim(len(R) - 0.1, -0.8); ax[1].set_xlim(85.8, 88)
ax[1].set_xlabel("테스트 정확도 (%)"); ax[1].legend(frameon=False, loc="lower right", fontsize=9)
save(fig, "results.png")
print("images ok")
