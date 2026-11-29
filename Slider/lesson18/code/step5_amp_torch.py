"""Step 5. PyTorch AMP: CIFAR-10 + ResNet18 (교재 Listing 18.1) 을 FP32 · FP16(AMP+GradScaler) · BF16 로 비교.
교재의 torch.cuda.amp 는 폐기 예정 → torch.amp.autocast("cuda") / torch.amp.GradScaler("cuda") 사용.
실행: python step5_amp_torch.py      (CUDA GPU 필요. 데이터 약 170MB 를 data/ 에 내려받음)
"""
import time
import numpy as np
import torch
from torch import nn
from torchvision.datasets import CIFAR10
from torchvision.models import resnet18


def gpu_data(train):
    """데이터를 한 번에 GPU 로 올려 둔다(읽기 병목을 없애 순수한 계산 속도만 비교)."""
    ds = CIFAR10("data", train=train, download=True)
    x = torch.from_numpy(ds.data).permute(0, 3, 1, 2).contiguous().cuda()   # uint8 (N, 3, 32, 32)
    return x, torch.tensor(ds.targets).cuda()


def run(mode, xtr, ytr, xte, yte, epochs=2, batch=256):
    torch.manual_seed(0)
    torch.backends.cudnn.allow_tf32 = mode != "fp32_strict"     # 기본값 True: FP32 합성곱도 TF32 텐서 코어를 쓴다
    dtype = {"fp32_strict": None, "fp32": None, "fp16": torch.float16, "bf16": torch.bfloat16}[mode]
    model = resnet18(num_classes=10).cuda()
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    loss_fn = nn.CrossEntropyLoss()
    scaler = torch.amp.GradScaler("cuda", enabled=(mode == "fp16"))   # BF16 은 범위가 넓어 필요 없다
    g = torch.Generator(device="cuda").manual_seed(0)
    times, hist = [], []
    for ep in range(epochs):
        model.train()
        torch.cuda.reset_peak_memory_stats()        # 마지막 에폭만 잰다(첫 에폭의 cudnn 자동 튜닝 작업 공간 제외)
        order = torch.randperm(len(xtr), device="cuda", generator=g)
        total = torch.zeros((), device="cuda")
        torch.cuda.synchronize(); t0 = time.perf_counter()
        for i in range(0, len(xtr), batch):
            j = order[i:i + batch]
            x, y = xtr[j].float() / 255, ytr[j]
            opt.zero_grad(set_to_none=True)
            with torch.amp.autocast("cuda", dtype=dtype, enabled=dtype is not None):   # ① 순전파만 감싼다
                loss = loss_fn(model(x), y)
            scaler.scale(loss).backward()        # ② 스케일한 손실로 역전파 (enabled=False 면 그냥 backward)
            scaler.step(opt)                     # ③ 되돌린 뒤 inf 가 없을 때만 갱신
            scaler.update()                      # ④ 스케일 조정
            total += loss.detach() * len(j)      # .item() 을 매번 부르면 GPU 를 기다리게 된다
        torch.cuda.synchronize(); times.append(time.perf_counter() - t0)
        hist.append(float(total) / len(xtr))
        print(f"  [{mode}] epoch {ep + 1}  loss {hist[-1]:.4f}  {times[-1]:.1f}s")
    mem = torch.cuda.max_memory_allocated() / 1024**2
    model.eval(); correct = 0
    with torch.inference_mode(), torch.amp.autocast("cuda", dtype=dtype, enabled=dtype is not None):
        for i in range(0, len(xte), 1000):
            correct += (model(xte[i:i + 1000].float() / 255).argmax(1) == yte[i:i + 1000]).sum().item()
    acc = correct / len(xte)
    print(f"  [{mode}] 테스트 정확도 {acc * 100:.2f}%   에폭당(2번째) {times[-1]:.1f}s   최대 메모리 {mem:.0f} MB   마지막 스케일 {scaler.get_scale() if mode == 'fp16' else '-'}")
    return {"hist": hist, "time": times, "mem": mem, "acc": acc}


if __name__ == "__main__":
    assert torch.cuda.is_available(), "GPU 가 필요하다 (Colab: 런타임 > 런타임 유형 변경 > GPU)"
    torch.backends.cudnn.benchmark = True
    print(torch.__version__, torch.cuda.get_device_name(0), "| BF16 지원:", torch.cuda.is_bf16_supported(),
          "| cudnn TF32:", torch.backends.cudnn.allow_tf32, "| matmul TF32:", torch.backends.cuda.matmul.allow_tf32)
    xtr, ytr = gpu_data(True); xte, yte = gpu_data(False)
    out = {m: run(m, xtr, ytr, xte, yte) for m in ("fp32_strict", "fp32", "fp16", "bf16")}
    for m in ("fp32", "fp16", "bf16"):
        print(f"{m}: 엄격한 FP32 대비 속도 {out['fp32_strict']['time'][-1] / out[m]['time'][-1]:.2f}배, 메모리 {out[m]['mem'] / out['fp32_strict']['mem'] * 100:.0f}%")
    out["gpu"] = torch.cuda.get_device_name(0)
    np.save("_amp_torch.npy", out)
