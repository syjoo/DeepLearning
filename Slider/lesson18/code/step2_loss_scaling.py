"""Step 2. 작은 기울기가 FP16 에서 0 이 되는 문제와 손실 스케일링(GradScaler 의 속)을 NumPy 로.
실행: python step2_loss_scaling.py
"""
import numpy as np


def survive(g):
    """FP16 으로 바꿨을 때 0 이 되지 않고 살아남은 비율."""
    return float((g.astype(np.float16) != 0).mean())


def full(g):
    """정밀도를 온전히 지킨(정상수 범위 ≥ 6.1e-5) 비율. 그보다 작으면 '비정상수'로 유효숫자를 잃는다."""
    a = np.abs(g.astype(np.float16).astype(np.float32))
    return float((a >= np.finfo(np.float16).tiny).mean())


class LossScaler:
    """동적 손실 스케일러: torch.amp.GradScaler 와 같은 규칙.
    ① 손실 × S 로 역전파  ② 기울기 ÷ S  ③ inf/NaN 이 있으면 이번 갱신을 건너뛰고 S 를 반으로
    ④ growth_interval 번 연속 괜찮으면 S 를 두 배로."""
    def __init__(self, init=2.0 ** 16, growth=2.0, backoff=0.5, growth_interval=2000):
        self.S, self.growth, self.backoff, self.interval, self.good = init, growth, backoff, growth_interval, 0

    def unscale(self, g16):
        g = g16.astype(np.float32) / self.S              # 되돌리기는 FP32 에서
        if not np.isfinite(g).all():
            self.S *= self.backoff; self.good = 0
            return None                                  # 이번 걸음은 건너뜀
        self.good += 1
        if self.good == self.interval:
            self.S *= self.growth; self.good = 0
        return g


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    # 실제 신경망의 기울기처럼 크기가 아주 다양한 값 (10^-10 ~ 10^-2)
    g = (10.0 ** rng.uniform(-10, -2, 100_000)).astype(np.float32) * rng.choice([-1, 1], 100_000)

    print("[스케일 S 에 따라 FP16 에서 살아남는 기울기 비율]")
    res = {}
    with np.errstate(over="ignore"):
        for S in (1, 2 ** 8, 2 ** 16, 2 ** 24):
            g16 = (g * S).astype(np.float16)
            ok = np.isfinite(g16).all()
            res[S] = (survive(g * S), full(g * S)) if ok else None
            print(f"  S = 2^{int(np.log2(S)):2d}: 0 이 안 됨 {survive(g * S) * 100:5.1f}%   정밀도 온전 {full(g * S) * 100:5.1f}%   넘침(inf) {'있음' if not ok else '없음'}")
    assert res[1][0] < 0.75 and res[1][1] < 0.5 and res[2 ** 16][0] > 0.95 and res[2 ** 24] is None

    print("\n[동적 스케일러: 너무 크면 줄이고, 한동안 괜찮으면 키운다]")
    sc = LossScaler(init=2.0 ** 24, growth_interval=3)
    log = []
    with np.errstate(over="ignore"):
        for step in range(8):
            g_scaled = (g[:1000] * sc.S).astype(np.float16)
            S_before = sc.S
            out = sc.unscale(g_scaled)
            log.append((step, S_before, out is not None))
            print(f"  step {step}: S = 2^{int(np.log2(S_before)):2d}  →  {'갱신' if out is not None else '건너뜀 (inf)'}")
    assert [ok for *_, ok in log][:2] == [False, False] and log[-1][2]
    np.save("_scaling.npy", res)
