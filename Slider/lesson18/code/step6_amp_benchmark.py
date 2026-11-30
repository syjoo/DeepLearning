"""Step 6. 언제 빨라지나? 행렬 크기에 따른 FP32 vs FP16 vs BF16 속도, 그리고 묶음 크기를 키울 수 있나.
실행: python step6_amp_benchmark.py    (CUDA GPU 필요)
"""
import time
import numpy as np
import torch
from torch import nn


def bench(f, n=20):
    f(); torch.cuda.synchronize()                 # 준비 운동
    t0 = time.perf_counter()
    for _ in range(n):
        f()
    torch.cuda.synchronize()                      # GPU 가 끝날 때까지 기다린 뒤 시간 재기
    return (time.perf_counter() - t0) / n


def peak_train_mem(batch, dtype):
    """MLP 학습 한 단계에서 '모델·옵티마이저 외에' 더 필요한 최대 메모리(MB) = 주로 활성값. 모자라면 None."""
    torch.cuda.empty_cache()
    model = nn.Sequential(*[m for _ in range(8) for m in (nn.Linear(2048, 2048), nn.ReLU())]).cuda()
    opt = torch.optim.Adam(model.parameters())
    try:
        def train_step():
            x = torch.randn(batch, 2048, device="cuda")
            with torch.amp.autocast("cuda", dtype=dtype, enabled=dtype is not None):
                loss = model(x).float().pow(2).mean()
            loss.backward(); opt.step(); opt.zero_grad(set_to_none=True)
        train_step(); torch.cuda.synchronize()          # Adam 상태까지 만들어 둔다
        base = torch.cuda.memory_allocated()
        torch.cuda.reset_peak_memory_stats()
        train_step(); torch.cuda.synchronize()
        return (torch.cuda.max_memory_allocated() - base) / 1024**2
    except torch.OutOfMemoryError:
        return None
    finally:
        del model, opt
        torch.cuda.empty_cache()


if __name__ == "__main__":
    assert torch.cuda.is_available(), "GPU 가 필요하다"
    print(torch.cuda.get_device_name(0))
    print("[n×n 행렬 곱: TFLOP/s (1초에 몇 조 번 계산)]")
    res = {}
    for n in (256, 1024, 4096, 8192):
        row = {}
        for name, dt in (("fp32", torch.float32), ("fp16", torch.float16), ("bf16", torch.bfloat16)):
            a, b = torch.randn(n, n, device="cuda", dtype=dt), torch.randn(n, n, device="cuda", dtype=dt)
            t = bench(lambda: a @ b)
            row[name] = 2 * n**3 / t / 1e12
        res[n] = row
        print(f"  n={n:5d}  FP32 {row['fp32']:6.1f}   FP16 {row['fp16']:6.1f}   BF16 {row['bf16']:6.1f}   → FP16 이 {row['fp16'] / row['fp32']:.1f}배")
    assert res[8192]["fp16"] > 1.5 * res[8192]["fp32"]

    print("[MLP(2048×8층) 학습 한 단계에 추가로 드는 메모리 (MB, 모델·Adam 제외)]")
    mem = {}
    for batch in (1024, 8192, 32768, 65536):
        mem[batch] = {k: peak_train_mem(batch, dt) for k, dt in (("fp32", None), ("fp16", torch.float16))}
        f = lambda v: f"{v:7.0f}" if v else "  메모리 부족"
        print(f"  batch {batch:6d}:  FP32 {f(mem[batch]['fp32'])}   AMP FP16 {f(mem[batch]['fp16'])}")
    np.save("_bench.npy", {"mm": res, "mem": mem, "gpu": torch.cuda.get_device_name(0)})
