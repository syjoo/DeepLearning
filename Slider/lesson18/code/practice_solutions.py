"""실습 문제 5개 솔루션. 실행: python practice_solutions.py"""
import math
import numpy as np
from step1_float_formats import decode
from step2_loss_scaling import LossScaler

# 문제 1. 비트 읽기 ----------------------------------------------------------------
v = decode("0", "10001", "1000000000", 15)               # (1 + 512/1024) × 2^(17−15)
print("문제 1:", v)
assert v == 6.0 and np.array([6.0], np.float16).view(np.uint16)[0] == 0b0_10001_1000000000

# 문제 2. 학습 메모리 (파라미터 1억 개, Adam) -----------------------------------------
N = 100_000_000
fp32 = N * (4 + 4 + 4 + 4)                                # 가중치 + 기울기 + m + v
amp = fp32 + N * 2                                        # + autocast 가 만드는 FP16 가중치 복사본
print(f"문제 2: FP32 {fp32 / 1e9:.1f} GB, AMP {amp / 1e9:.1f} GB (활성값 제외)")
assert (fp32, amp) == (1_600_000_000, 1_800_000_000)

# 문제 3. 스케일 고르기 -------------------------------------------------------------
tiny, big = float(np.finfo(np.float16).tiny), float(np.finfo(np.float16).max)
need = 2 ** math.ceil(math.log2(tiny / 1e-8))             # 1e-8 을 정상수 범위로 올릴 최소 2의 거듭제곱
limit = 2 ** math.floor(math.log2(big / 10))              # 기울기 10 이 넘치지 않는 최대
print(f"문제 3: 필요 S ≥ 2^{int(math.log2(need))}, 허용 S ≤ 2^{int(math.log2(limit))} → 동시에 만족 못 함")
assert need == 2 ** 13 and limit == 2 ** 12

# 문제 4. 묻히는 갱신 --------------------------------------------------------------
w = np.float16(1.0)
upd = np.float16(1e-3 * 0.3)
print("문제 4: w + 0.0003 =", float(w + upd), "| w − 0.0003 =", float(w - upd), "| 1 위쪽 칸 간격 2^-10, 아래쪽 2^-11")
assert w + upd == w and w - upd != w                      # 1 위로는 묻히고, 아래로는 칸이 촘촘해 반영된다

# 문제 5. 동적 스케일러 따라가기 ---------------------------------------------------------
sc, applied, trace = LossScaler(init=2.0 ** 16, growth_interval=3), 0, []
for has_inf in (False, True, False, False, False, True):
    g = np.array([np.inf if has_inf else 1.0], np.float16)
    with np.errstate(invalid="ignore"):
        applied += sc.unscale(g) is not None
    trace.append(int(math.log2(sc.S)))
print("문제 5: 매 걸음 뒤 S = 2^", trace, "| 실제 갱신", applied, "번")
assert trace == [16, 15, 15, 15, 16, 15] and applied == 4
print("모든 풀이가 맞습니다 ✔")
