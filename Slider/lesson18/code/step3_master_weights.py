"""Step 3. 왜 가중치 원본(master weights)과 합계는 FP32 로 두는가 — NumPy 실험 두 개.
실행: python step3_master_weights.py
"""
import numpy as np

if __name__ == "__main__":
    # (1) 작은 갱신이 묻힌다: w = 1, 매번 lr × g = 0.0001 씩 빼기
    w16, w32 = np.float16(1.0), np.float32(1.0)
    for _ in range(1000):
        w16 = np.float16(w16 - np.float16(1e-4))       # FP16 에 바로 갱신
        w32 = np.float32(w32 - np.float32(1e-4))       # FP32 원본에 갱신
    print(f"[갱신 1000번] 정답 0.9   FP16 가중치 {float(w16):.4f}   FP32 가중치 {float(w32):.4f}")
    assert w16 == 1.0 and abs(w32 - 0.9) < 1e-4

    # (2) 많이 더하면 오차가 쌓인다: 0.01 을 10000번
    s16 = np.float16(0)
    for _ in range(10000):
        s16 = np.float16(s16 + np.float16(0.01))
    s32 = np.float32(np.full(10000, 0.01, np.float32).sum())
    print(f"[합 10000번]  정답 100    FP16 누적 {float(s16):.2f}       FP32 누적 {float(s32):.2f}")
    assert s16 < 40 and abs(s32 - 100) < 0.01

    # (3) 그래서 텐서 코어는 'FP16 으로 곱하고 FP32 로 더한다'
    rng = np.random.default_rng(0)
    a, b = rng.random((64, 4096)).astype(np.float16), rng.random((4096, 64)).astype(np.float16)
    exact = a.astype(np.float64) @ b.astype(np.float64)
    acc32 = (a.astype(np.float32) @ b.astype(np.float32))
    acc16 = np.zeros((64, 64), np.float16)
    for k in range(0, 4096, 256):                      # FP16 로 조금씩 더하기
        acc16 = (acc16 + (a[:, k:k + 256].astype(np.float32) @ b[k:k + 256].astype(np.float32)).astype(np.float16)).astype(np.float16)
    e32, e16 = np.abs(acc32 - exact).max() / exact.max(), np.abs(acc16 - exact).max() / exact.max()
    print(f"[행렬 곱 4096] 상대오차  FP32 누적 {e32:.1e}   FP16 누적 {e16:.1e}")
    assert e16 > 10 * e32
