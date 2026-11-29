"""Step 4. NumPy 로 혼합 정밀도 학습을 처음부터: FP16 계산 + FP32 원본 가중치 + 동적 손실 스케일링.
텐서 코어처럼 '입력은 FP16 으로 반올림, 곱셈의 합은 FP32, 결과는 다시 FP16' 으로 흉내 낸다(속도가 아니라 '숫자'를 흉내).
비교: (A) FP32  (B) 혼합 정밀도  (C) 순수 FP16 (원본 가중치·스케일링 없음)
실행: python step4_mixed_mlp_numpy.py
"""
import numpy as np
from data import load
from mlp_numpy import init, loss_fn, Adam

h = lambda x: x.astype(np.float16).astype(np.float32)   # FP16 으로 반올림한 값(계산은 FP32 배열로)


def mm(a, b, half):
    return h(h(a) @ h(b)) if half else a @ b            # FP16 입력, FP32 누적, FP16 출력


def step(p, x, y, half, S):
    a = x.reshape(len(x), -1)
    z = mm(a, p["W1"], half) + p["b1"]
    hh = np.maximum(z, 0)
    s = mm(hh, p["W2"], half) + p["b2"]
    loss, g = loss_fn(s, y)                              # 손실(softmax)은 FP32 로 — autocast 도 그렇게 한다
    g = g * S                                            # ① 손실 스케일링
    if half:
        g = h(g)
    gh = mm(g, p["W2"].T, half)
    gz = gh * (z > 0)
    grads = {"W2": mm(hh.T, g, half), "b2": g.sum(0), "W1": mm(a.T, gz, half), "b1": gz.sum(0)}
    return loss, grads


def train(mode, x, y, epochs=3, batch=64, seed=0):
    p, rng = init(seed), np.random.default_rng(seed)
    opt, S, good, skipped, hist = Adam(p), (2.0 ** 16 if mode == "mixed" else 1.0), 0, 0, []
    half = mode != "fp32"
    for ep in range(epochs):
        order, total = rng.permutation(len(x)), 0.0
        for i in range(0, len(x), batch):
            j = order[i:i + batch]
            with np.errstate(over="ignore", invalid="ignore", divide="ignore"):
                loss, g = step(p, x[j], y[j], half, S)
            g = {k: v / S for k, v in g.items()}         # ② 되돌리기 (FP32)
            if mode == "fp16" and not np.isfinite(loss):
                print(f"  [fp16 ] {ep * ((len(x) + batch - 1) // batch) + i // batch + 1} 번째 갱신에서 손실이 NaN → 학습 붕괴")
                return p, hist + [float("nan")], skipped
            if mode != "fp16" and not all(np.isfinite(v).all() for v in g.values()):
                S, good, skipped = S / 2, 0, skipped + 1  # ③ 넘쳤으면 건너뛰고 S 를 반으로
                continue
            if mode == "mixed":
                good += 1
                if good == 2000:
                    S, good = S * 2, 0                   # ④ 한동안 괜찮으면 S 를 두 배로
            with np.errstate(over="ignore", invalid="ignore", divide="ignore"):
                opt.step(p, g)                           # FP32 원본 가중치를 갱신
            if mode == "fp16":                            # 순수 FP16: 가중치와 Adam 상태도 FP16 으로 저장
                for d in (p, opt.m, opt.v):
                    for k in d:
                        d[k] = h(d[k])
            total += loss * len(j)
        hist.append(total / len(x))
        print(f"  [{mode:5s}] epoch {ep + 1}  loss {hist[-1]:.4f}  S=2^{int(np.log2(S))}  건너뜀 {skipped}")
    return p, hist, skipped


def evaluate(p, x, y, half):
    a = x.reshape(len(x), -1)
    with np.errstate(over="ignore", invalid="ignore"):
        s = mm(np.maximum(mm(a, p["W1"], half) + p["b1"], 0), p["W2"], half) + p["b2"]
    return float((s.argmax(1) == y).mean())


if __name__ == "__main__":
    (xtr, ytr), (xte, yte) = load()
    out = {}
    for mode in ("fp32", "mixed", "fp16"):
        p, hist, sk = train(mode, xtr, ytr)
        out[mode] = {"hist": hist, "acc": evaluate(p, xte, yte, mode != "fp32"), "skipped": sk}
        print(f"  → 테스트 정확도 {out[mode]['acc'] * 100:.2f}%")
    assert abs(out["mixed"]["acc"] - out["fp32"]["acc"]) < 0.01
    np.save("_mixed_numpy.npy", out)
