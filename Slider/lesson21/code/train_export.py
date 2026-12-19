"""서비스에 올릴 모델 두 개를 만든다.
(1) NumPy MLP → model/weights.npz + manifest.json   (2) PyTorch CNN(Lesson 20 Listing 20.6) → cnn_scripted.pt (TorchScript)
"""
import json, os, sys, platform, hashlib, datetime
import numpy as np
from data import load
import mlp_numpy as M

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "model")


def main(epochs=4, seed=0):
    os.makedirs(OUT, exist_ok=True)
    (xtr, ytr), (xte, yte) = load()
    p = M.init(seed=seed, hidden=128)
    M.fit(p, xtr, ytr, epochs=epochs, seed=seed)
    acc = M.evaluate(p, xte, yte)
    np.savez(os.path.join(OUT, "weights.npz"), **p)
    with open(os.path.join(OUT, "weights.npz"), "rb") as f:
        sha = hashlib.sha256(f.read()).hexdigest()
    man = {"name": "fashion-mlp", "version": "1.0.0", "created": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
           "arch": "784-128-10 ReLU", "preprocess": "gray, resize 28x28, /255 (밝은 물체 + 검은 배경)",
           "hyper": {"epochs": epochs, "seed": seed, "hidden": 128}, "metrics": {"test_acc": round(acc, 4)},
           "numpy": np.__version__, "python": platform.python_version(), "files": {"weights.npz": sha}}
    with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(man, f, ensure_ascii=False, indent=2)
    print(f"NumPy MLP 저장: {OUT}  시험 정확도 {acc:.4f}")


def export_cnn(epochs=3):
    import torch
    from torch_common import Net, data, train, acc
    torch.manual_seed(0)
    xtr, ytr, xte, yte = data()
    m = train(Net(), xtr, ytr, epochs=epochs)
    torch.jit.script(m).save(os.path.join(HERE, "cnn_scripted.pt"))
    print(f"TorchScript 저장: cnn_scripted.pt  시험 정확도 {acc(m, xte, yte):.4f}")


if __name__ == "__main__":
    main()
    if "--cnn" in sys.argv:
        export_cnn()
