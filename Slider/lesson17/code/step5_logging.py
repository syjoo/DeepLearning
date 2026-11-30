"""Step 5. 학습 기록 남기기: CSV(NumPy 만으로) + TensorBoard(있으면).
교재 코드의 빠진 부분(step 변수, writer.close)을 채웠다.
실행: python step5_logging.py      보기(Colab): %load_ext tensorboard  →  %tensorboard --logdir runs
"""
import csv, os
import numpy as np
from data import load
from mlp_numpy import init, forward, loss_fn, backward, Adam

try:
    from torch.utils.tensorboard import SummaryWriter      # pip install tensorboard
except ImportError:
    SummaryWriter = None

if __name__ == "__main__":
    (xtr, ytr), (xte, yte) = load()
    p, rng = init(0), np.random.default_rng(0)
    opt = Adam(p)
    writer = SummaryWriter("runs/numpy_mlp") if SummaryWriter else None
    print("TensorBoard 기록:", "runs/numpy_mlp" if writer else "없음 (tensorboard 미설치) → CSV 만")
    last_acc = None
    step = 0                                                # 교재 코드에는 정의가 없던 변수
    with open("_log.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["step", "epoch", "train_loss", "test_acc"])
        for ep in range(2):
            order = rng.permutation(len(xtr))
            for i in range(0, len(xtr), 64):
                j = order[i:i + 64]
                s, cache = forward(p, xtr[j])
                loss, g = loss_fn(s, ytr[j])
                opt.step(p, backward(p, cache, g))
                step += 1
                acc = ""
                if step % 100 == 0:                         # 매 걸음은 너무 많다 → 100 걸음마다 테스트
                    acc = last_acc = float((forward(p, xte)[0].argmax(1) == yte).mean())
                    if writer:
                        writer.add_scalar("Acc/test", acc, step)
                w.writerow([step, ep + 1, f"{loss:.5f}", acc])
                if writer:
                    writer.add_scalar("Loss/train", float(loss), step)
            print(f"epoch {ep + 1}  step {step}  마지막 test_acc {last_acc:.4f}")
    if writer:
        writer.close()                                      # 닫아야 파일에 끝까지 기록된다
    rows = list(csv.DictReader(open("_log.csv")))
    print(f"CSV {len(rows)} 줄 저장 (_log.csv)")
    assert len(rows) == step == 2 * 938
    if writer:
        print("TensorBoard 이벤트 파일:", os.listdir("runs/numpy_mlp"))
