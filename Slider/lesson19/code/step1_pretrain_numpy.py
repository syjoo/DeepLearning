"""Step 1. 원천 과제에서 사전 학습 (NumPy). 깨끗한 Fashion-MNIST 10종 전체(6만 장)로 몸통(W1,W2)+머리(W3)를 학습해 저장한다.
이어서 목표 과제(같은 10종이지만 잡음이 낀 사진)에 그대로 적용해 본다: 사전 학습 모델은 새 환경에서 얼마나 무너지는가?
실행: python step1_pretrain_numpy.py
"""
import numpy as np
from data import load
from transfer_np import init, fit, acc, noisy

if __name__ == "__main__":
    (xtr, ytr), (xte, yte) = load()
    p = fit(init(10, seed=0), xtr, ytr, epochs=5)
    a_clean, a_noisy = acc(p, xte, yte), acc(p, noisy(xte), yte)
    print(f"사전 학습 완료 (깨끗한 60000장 5에폭): 깨끗한 시험 {a_clean:.3f}")
    print(f"그대로 잡음 사진에 적용(전이 없이): 시험 {a_noisy:.3f}  ← 환경이 바뀌면 무너진다")
    assert a_clean > 0.84 and a_noisy < 0.4
    np.savez("_pretrained.npz", **p)
