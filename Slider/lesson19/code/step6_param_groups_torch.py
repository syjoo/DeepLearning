"""Step 6. 층별 학습률(파라미터 그룹)과 식 (19.1)  θ ← θ − η ∇L.
  ① SGD 한 걸음을 손으로 계산한 값과 optimizer.step() 이 같음을 확인  ② 몸통 η 작게 · 머리 η 크게  ③ 점진적 해동
실행: python step6_param_groups_torch.py
"""
import numpy as np
import torch
from torch_common import data, make, freeze, train, acc

if __name__ == "__main__":
    # ① 식 (19.1): 한 걸음 θ_new = θ − η·∇L 을 손으로 계산 (층별 η)
    m = make(True)
    x, y = data(200)[:2]
    lrs = {"body": 1e-4, "head": 1e-2}
    opt = torch.optim.SGD([{"params": [p for n, p in m.named_parameters() if not n.startswith("fc")], "lr": lrs["body"]},
                           {"params": m.fc.parameters(), "lr": lrs["head"]}])
    m.train()
    torch.nn.functional.cross_entropy(m(x[:64]), y[:64]).backward()
    w0, g0 = m.layer4[1].conv2.weight.detach().clone(), m.layer4[1].conv2.weight.grad.clone()
    f0, fg = m.fc.weight.detach().clone(), m.fc.weight.grad.clone()
    opt.step()
    assert torch.allclose(m.layer4[1].conv2.weight, w0 - lrs["body"] * g0, atol=1e-7)   # 몸통: η = 1e-4
    assert torch.allclose(m.fc.weight, f0 - lrs["head"] * fg, atol=1e-7)                 # 머리: η = 1e-2
    print("① 식 (19.1) 확인: 그룹마다 다른 η 로 θ − η∇L 이 그대로 적용된다")

    # ② 같은 모델을 세 가지 학습률로 (전체 미세조정)
    xtr, ytr, xte, yte = data(2000)
    body = lambda m: [p for n, p in m.named_parameters() if not n.startswith("fc")]
    out = {}
    for name, g in (("전부 η=1e-2", lambda m: [{"params": m.parameters(), "lr": 1e-2}]),
                    ("전부 η=1e-4", lambda m: [{"params": m.parameters(), "lr": 1e-4}]),
                    ("몸통 1e-4 · 머리 1e-3", lambda m: [{"params": body(m), "lr": 1e-4}, {"params": m.fc.parameters(), "lr": 1e-3}])):
        a = []
        for s in range(3):
            mm = make(True, s)
            train(mm, xtr, ytr, g(mm), epochs=5, seed=s)
            a.append(acc(mm, xte, yte))
        out[name] = float(np.mean(a)); print(f"② {name:22s} 시험 정확도 {out[name]:.3f}")
    assert out["전부 η=1e-2"] < out["몸통 1e-4 · 머리 1e-3"]
    # ③ 점진적 해동: 머리 3에폭 → layer4 까지 3에폭 → 전체 4에폭
    a = []
    for s in range(3):
        mm = make(True, s)
        for fr, ep, lr in (("all", 3, 1e-3), (("conv1", "bn1", "layer1", "layer2", "layer3"), 3, 3e-4), ((), 4, 1e-4)):
            freeze(mm, fr)
            train(mm, xtr, ytr, [{"params": [p for p in mm.parameters() if p.requires_grad], "lr": lr}], epochs=ep, seed=s, bn_eval=(fr == "all"))
        a.append(acc(mm, xte, yte))
    print(f"③ 점진적 해동        시험 정확도 {np.mean(a):.3f}")
    out["점진적 해동"] = float(np.mean(a))
    np.save("_groups.npy", out, allow_pickle=True)
