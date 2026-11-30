"""슬라이드 그림. step2, step5, step6 을 먼저 실행한 뒤: python make_images.py"""
import csv, os
import numpy as np
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt

plt.rcParams.update({"font.family": "Malgun Gothic", "axes.unicode_minus": False, "axes.spines.top": False, "axes.spines.right": False, "font.size": 11})
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images")
def save(fig, n): fig.tight_layout(); fig.savefig(os.path.join(OUT, n), dpi=200, facecolor="white"); plt.close(fig)
TEAL, ORG, PUR, GRY = "#0E7490", "#C2410C", "#6D28D9", "#9AA5AD"

# 1) 학습 기록 (11 x 3.6 in)
rows = list(csv.DictReader(open("_log.csv")))
step = np.array([int(r["step"]) for r in rows]); loss = np.array([float(r["train_loss"]) for r in rows])
acc = [(int(r["step"]), float(r["test_acc"])) for r in rows if r["test_acc"]]
fig, ax = plt.subplots(1, 2, figsize=(11, 3.6))
ax[0].plot(step, loss, color=GRY, lw=0.6, label="묶음 하나의 손실 (흔들림)")
ma = np.convolve(loss, np.ones(100) / 100, mode="valid")
ax[0].plot(step[99:], ma, color=TEAL, lw=2, label="최근 100 묶음 평균")
ax[0].axvline(938, color=ORG, ls=":"); ax[0].text(950, 1.2, "1 에폭 끝", color=ORG)
ax[0].set_xlabel("step (갱신 횟수)"); ax[0].set_ylabel("훈련 손실"); ax[0].set_ylim(0, 2.0); ax[0].legend(frameon=False, loc="upper right")
s, a = zip(*acc); ax[1].plot(s, np.array(a) * 100, "o-", color=PUR, ms=4)
ax[1].set_xlabel("step"); ax[1].set_ylabel("테스트 정확도 (%)"); ax[1].set_title("100 step 마다 기록", fontsize=11)
save(fig, "log_curve.png")

# 2) 속도 (11 x 3.4 in)
t = np.load("_timing.npy", allow_pickle=True).item(); io = np.load("_io.npy", allow_pickle=True).item()
fig, ax = plt.subplots(1, 2, figsize=(11, 3.4))
n = np.array(sorted(t["mm"])); ms = np.array([t["mm"][k] for k in n]) * 1000
ax[0].loglog(n, ms, "o-", color=TEAL, label="측정 (NumPy, CPU)")
ax[0].loglog(n, ms[0] * (n / n[0]) ** 3, "--", color=GRY, label="n³ 에 비례한다면")
ax[0].xaxis.set_minor_formatter(matplotlib.ticker.NullFormatter()); ax[0].set_xticks(n); ax[0].set_xticklabels(n); ax[0].set_yticks([0.1, 1, 10, 100]); ax[0].set_yticklabels(["0.1", "1", "10", "100"]); ax[0].set_xlabel("행렬 크기 n"); ax[0].set_ylabel("n×n 곱 시간 (ms)"); ax[0].legend(frameon=False)
lab = ["파일 2000개\n읽기", "파일 하나\n읽기"]; v = [io["r_small"], io["r_one"]]
ax[1].barh(lab, v, color=[ORG, TEAL]); ax[1].set_xscale("log"); ax[1].set_xlabel("시간 (초, 로그 눈금)")
for i, x in enumerate(v): ax[1].text(x * 1.2, i, f"{x:.3f}s" if x < 1 else f"{x:.1f}s", va="center")
ax[1].set_xlim(0.005, 100); ax[1].set_xticks([0.01, 0.1, 1, 10, 100]); ax[1].set_xticklabels(["0.01", "0.1", "1", "10", "100"]); ax[1].set_title("같은 그림 2000장 (이 PC 의 로컬 디스크)", fontsize=11)
save(fig, "speed.png")
print("images ok")
