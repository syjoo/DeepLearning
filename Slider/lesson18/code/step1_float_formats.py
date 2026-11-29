"""Step 1. 실수는 비트로 어떻게 저장될까? FP32 · FP16 · BF16 을 NumPy 로 뜯어보기.
실행: python step1_float_formats.py
"""
import numpy as np


def bits(x, dtype):
    """실수 하나를 (부호, 지수, 가수) 비트 문자열로."""
    if dtype == "bf16":
        u = int(to_bf16(np.array([x], np.float32)).view(np.uint32)[0]) >> 16
        e, m = 8, 7
    else:
        v = np.array([x], dtype)
        u = int(v.view(np.uint16 if dtype == np.float16 else np.uint32)[0])
        e, m = (5, 10) if dtype == np.float16 else (8, 23)
    s = format(u, f"0{1 + e + m}b")
    return s[0], s[1:1 + e], s[1 + e:]


def to_bf16(x):
    """BF16 흉내: FP32 의 위쪽 16비트만 남긴다(가장 가까운 짝수로 반올림). NumPy 에는 bf16 형이 없다."""
    u = x.astype(np.float32).view(np.uint32)
    u = (u + 0x7FFF + ((u >> 16) & 1)) & 0xFFFF0000
    return u.view(np.float32)


def decode(sign, exp, man, bias):
    """비트 → 값:  (−1)^부호 × (1 + 가수/2^가수비트수) × 2^(지수 − 치우침)"""
    E, M = int(exp, 2), int(man, 2)
    return (-1) ** int(sign) * (1 + M / 2 ** len(man)) * 2.0 ** (E - bias)


if __name__ == "__main__":
    print("[0.1 은 비트로 어떻게 저장될까]")
    for name, dt, bias in (("FP32", np.float32, 127), ("FP16", np.float16, 15), ("BF16", "bf16", 127)):
        s, e, m = bits(0.1, dt)
        val = decode(s, e, m, bias)
        print(f"  {name}: 부호 {s} | 지수 {e} | 가수 {m}  →  {val:.10f}")
    assert decode(*bits(0.1, np.float16), 15) == float(np.float16(0.1))

    print("\n[범위와 정밀도]")
    f16, f32 = np.finfo(np.float16), np.finfo(np.float32)
    bf_eps, bf_max = 2.0 ** -7, float(to_bf16(np.array([3.3895e38]))[0])
    print(f"  {'':6s}{'가장 큰 수':>14s}{'가장 작은 정상수':>16s}{'eps (1 다음 칸)':>18s}")
    print(f"  FP32  {f32.max:14.3e}{f32.tiny:16.3e}{f32.eps:18.3e}")
    print(f"  FP16  {f16.max:14.3e}{f16.tiny:16.3e}{f16.eps:18.3e}")
    print(f"  BF16  {bf_max:14.3e}{f32.tiny:16.3e}{bf_eps:18.3e}")
    assert f16.max == 65504 and f16.eps == 2 ** -10

    print("\n[FP16 에서 생기는 일]")
    h = np.float16
    with np.errstate(over="ignore"):
        print("  넘침(overflow)  :  70000      →", h(70000))
        print("  사라짐(underflow):  1e-8       →", h(1e-8), "  (가장 작은 수 ≈ 6e-8)")
        print("  묻힘(swamping)  :  2048 + 1   →", float(h(2048) + h(1)))
        print("  정밀도          :  1 + 0.0004 →", h(1) + h(0.0004))
        print("  BF16 는 넘치지 않는다: 70000 →", to_bf16(np.array([70000.0]))[0], " 대신 거칠다: 1 + 0.003 →", to_bf16(np.array([1.003]))[0], "(칸 간격 0.0078)")
        assert np.isinf(h(70000)) and h(1e-8) == 0 and h(2048) + h(1) == 2048
        assert to_bf16(np.array([1.003]))[0] == 1.0
