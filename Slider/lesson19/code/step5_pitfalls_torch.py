"""Step 5. 원본 코드의 함정 세 가지 (PyTorch).
  ① 1채널 28x28 을 그대로 넣으면 오류  ② pretrained=True 는 경고(구식)  ③ requires_grad=False 로 얼려도 BatchNorm 통계는 train() 에서 바뀐다
실행: python step5_pitfalls_torch.py
"""
import warnings
import torch, torch.nn as nn
from torchvision.models import resnet18
from torch_common import data, make, freeze, train, acc, DEV

if __name__ == "__main__":
    # ① 원본 그대로
    with warnings.catch_warnings(record=True) as w:
        warnings.simplefilter("always")
        m = resnet18(pretrained=True)                                      # ② 경고가 난다 (weights= 를 쓰라는 안내)
    print("② 경고:", str(w[0].message)[:60], "…")
    m.fc = nn.Linear(512, 10)
    try:
        m(torch.zeros(2, 1, 28, 28))
    except RuntimeError as e:
        print("① 오류:", str(e)[:75], "…")
    else:
        raise AssertionError("1채널 입력이 통과하면 안 된다")

    # ③ BatchNorm: 얼린 몸통의 '이동 평균'은 학습하는 동안에도 갱신된다
    xtr, ytr, xte, yte = data(2000)
    for bn_eval in (False, True):
        m = make(True); freeze(m, "all")
        before = m.layer4[1].bn2.running_mean.clone()
        train(m, xtr, ytr, [{"params": m.fc.parameters(), "lr": 1e-3}], epochs=3, bn_eval=bn_eval)
        moved = float((m.layer4[1].bn2.running_mean - before).abs().max())
        print(f"③ BN 평가 모드 고정={bn_eval!s:5}: 얼린 층의 running_mean 이동 {moved:.4f}, 시험 정확도 {acc(m, xte, yte):.3f}")
        assert (moved > 1e-3) == (not bn_eval)
