"""Step 4. ResNet18(ImageNet 사전 학습)을 Fashion-MNIST 에 세 전략으로: 특징 추출 / 부분 미세조정(layer4) / 전체 미세조정 / 처음부터.
학습 데이터는 2000장(클래스당 200)만. 실행: python step4_resnet_strategies_torch.py  (GPU 권장, 가중치는 처음 한 번 내려받음)
"""
import time
import numpy as np
import torch
from torch_common import data, make, freeze, n_trainable, train, acc

if __name__ == "__main__":
    xtr, ytr, xte, yte = data(2000)
    res = {}
    for name, pre, frozen, lr in (("처음부터", False, (), 1e-3),
                                  ("특징 추출", True, "all", 1e-3),
                                  ("부분 미세조정(layer4)", True, ("conv1", "bn1", "layer1", "layer2", "layer3"), 3e-4),
                                  ("전체 미세조정", True, (), 1e-4)):
        accs = []
        for seed in range(3):
            m = make(pre, seed); freeze(m, frozen)
            t0 = time.time()
            train(m, xtr, ytr, [{"params": [p for p in m.parameters() if p.requires_grad], "lr": lr}], epochs=5, seed=seed, bn_eval=(frozen == "all"))
            accs.append(acc(m, xte, yte))
        res[name] = (float(np.mean(accs)), float(np.std(accs)), n_trainable(m), time.time() - t0)
        print(f"{name:22s} 정확도 {res[name][0]:.3f} ± {res[name][1]:.3f}   학습 파라미터 {res[name][2]:>10,}   {res[name][3]:.1f}초/회")
    assert res["특징 추출"][0] > res["처음부터"][0] and res["전체 미세조정"][0] > res["특징 추출"][0]
    np.save("_resnet.npy", res, allow_pickle=True)
