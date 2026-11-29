"""슬라이드 그림. step2, step4, step5, step6 을 먼저 실행한 뒤: python make_images.py"""
import os
import numpy as np
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt

plt.rcParams.update({"font.family": "Malgun Gothic", "axes.unicode_minus": False, "axes.spines.top": False, "axes.spines.right": False, "font.size": 11})
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images")
def save(fig, n): fig.tight_layout(); fig.savefig(os.path.join(OUT, n), dpi=200, facecolor="white"); plt.close(fig)
ld = lambda n: np.load(n, allow_pickle=True).item()
TEAL, ORG, PUR, GRN, RED, GRY = "#0E7490", "#C2410C", "#6D28D9", "#15803D", "#B91C1C", "#9AA5AD"

# 1) 수직선 위의 FP16: 표현 가능한 범위 (11 x 2.8 in)
fig, ax = plt.subplots(figsize=(11, 2.8))
for name, lo, sub, hi, y, c in (("FP32", 1.18e-38, 1.4e-45, 3.4e38, 2, TEAL), ("BF16", 1.18e-38, 9.2e-41, 3.39e38, 1, PUR), ("FP16", 6.1e-5, 6.0e-8, 65504, 0, ORG)):
    ax.plot([np.log10(sub), np.log10(lo)], [y, y], color=c, lw=4, alpha=0.35)
    ax.plot([np.log10(lo), np.log10(hi)], [y, y], color=c, lw=8)
    ax.text(np.log10(hi) + 1, y, f"최대 {hi:.3g}", va="center", color=c, fontsize=10)
ax.axvspan(-10, -2, color="#FDE8E8", zorder=0); ax.text(-6, 2.55, "작은 기울기가 사는 곳", ha="center", color=RED, fontsize=10)
ax.set_yticks([0, 1, 2]); ax.set_yticklabels(["FP16", "BF16", "FP32"]); ax.set_xlim(-46, 50); ax.set_ylim(-0.6, 2.9)
ax.set_xlabel("크기 (10의 몇 제곱).  진한 막대 = 정밀도 온전,  옅은 막대 = 비정상수(유효숫자 감소)")
save(fig, "ranges.png")

# 2) 손실 스케일링: 살아남는 비율 (5.4 x 3.4 in)
r = ld("_scaling.npy")
fig, ax = plt.subplots(figsize=(5.4, 3.4))
lab = [f"2^{int(np.log2(S))}" for S in r]; x = np.arange(len(r))
z = [v[0] * 100 if v else 0 for v in r.values()]; f = [v[1] * 100 if v else 0 for v in r.values()]
ax.bar(x - 0.2, z, 0.4, color=GRY, label="0 이 안 됨"); ax.bar(x + 0.2, f, 0.4, color=TEAL, label="정밀도 온전")
for i, v in enumerate(r.values()):
    if v is None: ax.text(i, 50, "넘침\n(inf)", ha="center", color=RED, fontweight="bold")
ax.set_xticks(x); ax.set_xticklabels(lab); ax.set_xlabel("손실 스케일 S"); ax.set_ylabel("FP16 에서 살아남은 기울기 (%)"); ax.legend(frameon=False, fontsize=9, loc="upper left")
save(fig, "scaling.png")

# 3) GPU 측정 (11 x 3.4 in)
b, a = ld("_bench.npy"), ld("_amp_torch.npy")
fig, ax = plt.subplots(1, 2, figsize=(11, 3.4))
n = np.array(sorted(b["mm"]))
for k, c, m in (("fp32", TEAL, "o-"), ("fp16", ORG, "s-"), ("bf16", PUR, "^--")):
    ax[0].semilogx(n, [b["mm"][i][k] for i in n], m, color=c, label=k.upper(), base=2)
ax[0].set_xticks(n); ax[0].set_xticklabels(n); ax[0].set_xlabel("n×n 행렬 곱의 n"); ax[0].set_ylabel("TFLOP/s"); ax[0].legend(frameon=False); ax[0].set_title("행렬이 커야 텐서 코어가 일한다", fontsize=11)
modes = [("fp32_strict", "FP32\n(TF32 끔)", GRY), ("fp32", "FP32\n(기본: TF32)", TEAL), ("fp16", "AMP\nFP16", ORG), ("bf16", "AMP\nBF16", PUR)]
t = [a[m]["time"][-1] for m, *_ in modes]
ax[1].bar([l for _, l, _ in modes], t, color=[c for *_, c in modes])
for i, v in enumerate(t): ax[1].text(i, v + 0.05, f"{v:.1f}s", ha="center")
ax[1].set_ylabel("1 에폭 시간 (초)"); ax[1].set_title("ResNet18 · CIFAR-10 · 묶음 256", fontsize=11)
save(fig, "gpu_bench.png")
print("images ok")
