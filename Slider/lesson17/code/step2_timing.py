"""Step 2. 시간 재기 (%%time / %timeit 의 속).  NumPy 로 원리 → PyTorch GPU 에서의 함정.
실행: python step2_timing.py
"""
import time, timeit
import numpy as np


def measure(f, repeat=5):
    """여러 번 재서 중앙값. 첫 실행(준비 운동)은 버린다."""
    f()
    ts = []
    for _ in range(repeat):
        t0 = time.perf_counter()                    # 시계: 벽시계 시간(wall time), 아주 촘촘함
        f()
        ts.append(time.perf_counter() - t0)
    return float(np.median(ts))


if __name__ == "__main__":
    rng = np.random.default_rng(0)

    # (1) 행렬 곱: 크기가 2배면 계산량은 2³ = 8배
    print("[NumPy 행렬 곱]")
    prev = None
    res = {}
    for n in (256, 512, 1024, 2048):
        a, b = rng.random((n, n), dtype=np.float32), rng.random((n, n), dtype=np.float32)
        t = measure(lambda: a @ b)
        res[n] = t
        gflops = 2 * n**3 / t / 1e9                 # 곱셈+덧셈 = 2·n³ 번의 계산
        print(f"  n={n:5d}  {t * 1000:8.2f} ms  {gflops:6.1f} GFLOP/s" + (f"   (앞의 {t / prev:.1f}배)" if prev else ""))
        prev = t

    # (2) timeit = %timeit 이 하는 일: 여러 번 돌려 평균
    a = rng.random(1_000_000)
    loop = timeit.timeit(lambda: sum(float(v) for v in a[:100_000]), number=3) / 3
    vec = timeit.timeit(lambda: a[:100_000].sum(), number=3) / 3
    print(f"[timeit] 파이썬 for 합 {loop * 1000:.1f} ms  vs  NumPy sum {vec * 1000:.3f} ms  → {loop / vec:.0f}배")
    assert loop > vec

    # (3) GPU 의 함정: GPU 는 '주문만 받고 바로 돌아온다'(비동기)
    try:
        import torch
    except ImportError:
        torch = None
    if torch is not None and torch.cuda.is_available():
        x = torch.randn(4096, 4096, device="cuda")
        (x @ x); torch.cuda.synchronize()           # 준비 운동
        t0 = time.perf_counter(); y = x @ x; wrong = time.perf_counter() - t0
        torch.cuda.synchronize()
        t0 = time.perf_counter(); y = x @ x; torch.cuda.synchronize(); right = time.perf_counter() - t0
        print(f"[GPU {torch.cuda.get_device_name(0)}] 동기화 없이 {wrong * 1000:.3f} ms (틀림)  /  synchronize 후 {right * 1000:.2f} ms")
        a = x.cpu().numpy()
        cpu = measure(lambda: a @ a, repeat=2)
        print(f"  같은 4096×4096 곱, NumPy CPU {cpu * 1000:.0f} ms → GPU 가 {cpu / right:.0f}배 빠름")
        np.save("_timing.npy", {"mm": res, "gpu_wrong": wrong, "gpu_right": right, "cpu4096": cpu, "gpu": torch.cuda.get_device_name(0)})
    else:
        print("[GPU] 없음 — GPU 실험은 건너뜀 (Colab: 런타임 > 런타임 유형 변경 > GPU)")
        np.save("_timing.npy", {"mm": res})
