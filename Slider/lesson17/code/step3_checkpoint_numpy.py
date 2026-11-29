"""Step 3. 끊겨도 이어서 학습하기: 체크포인트(NumPy).
Colab 의 가상 머신은 언젠가 사라진다 → '이어 하기에 필요한 모든 것'을 Drive 에 저장해 두어야 한다.
실험: (A) 끊김 없이 4 에폭  (B) 2 에폭 뒤 끊김 → 체크포인트에서 이어서 4 에폭  (C) 가중치만 저장하고 이어서
실행: python step3_checkpoint_numpy.py
"""
import json, os
import numpy as np
from data import load
from mlp_numpy import init, forward, loss_fn, backward, Adam, evaluate


def ckpt_dir(name):
    """Colab 이면 Drive 에, 아니면 현재 폴더에 저장할 곳."""
    root = "/content/drive/MyDrive/lesson17" if os.path.isdir("/content/drive/MyDrive") else "."
    path = os.path.join(root, name)
    os.makedirs(path, exist_ok=True)
    return path


def save_atomic(path, **arrays):
    """임시 파일에 다 쓴 뒤 이름을 바꾼다 → 쓰다가 끊겨도 옛 체크포인트는 멀쩡하다."""
    tmp = path + ".tmp.npz"
    np.savez(tmp, **arrays)
    os.replace(tmp, path)                                   # 이름 바꾸기는 '한 번에' 일어난다


def save_ckpt(path, epoch, p, opt, rng, hist, with_opt=True):
    a = {f"p_{k}": v for k, v in p.items()}
    if with_opt:
        a |= {f"m_{k}": v for k, v in opt.m.items()} | {f"v_{k}": v for k, v in opt.v.items()}
        a["t"] = np.array(opt.t)
    a["epoch"] = np.array(epoch)
    a["rng"] = np.array(json.dumps(rng.bit_generator.state))   # 섞는 순서도 이어지게
    a["hist"] = np.array(hist)
    save_atomic(path, **a)


def load_ckpt(path):
    z = np.load(path)
    p = {k[2:]: z[k] for k in z.files if k.startswith("p_")}
    opt = Adam(p)
    if "t" in z.files:
        opt.m = {k[2:]: z[k] for k in z.files if k.startswith("m_")}
        opt.v = {k[2:]: z[k] for k in z.files if k.startswith("v_")}
        opt.t = int(z["t"])
    rng = np.random.default_rng()
    rng.bit_generator.state = json.loads(str(z["rng"]))
    return int(z["epoch"]), p, opt, rng, list(z["hist"])


class Disconnected(Exception):
    """런타임 끊김 흉내."""


def train(x, y, epochs, path=None, resume=False, stop_after=None, with_opt=True, batch=64):
    if resume and path and os.path.exists(path):
        start, p, opt, rng, hist = load_ckpt(path)
        print(f"  체크포인트 발견 → {start} 에폭 다음부터 이어서")
    else:
        start, p, rng, hist = 0, init(0), np.random.default_rng(0), []
        opt = Adam(p)
    for ep in range(start, epochs):
        order, total = rng.permutation(len(x)), 0.0
        for i in range(0, len(x), batch):
            j = order[i:i + batch]
            s, cache = forward(p, x[j])
            loss, g = loss_fn(s, y[j])
            opt.step(p, backward(p, cache, g))
            total += loss * len(j)
        hist.append(total / len(x))
        print(f"  epoch {ep + 1}  loss {hist[-1]:.4f}")
        if path:
            save_ckpt(path, ep + 1, p, opt, rng, hist, with_opt)     # 에폭마다 저장
        if stop_after and ep + 1 == stop_after:
            raise Disconnected(f"{ep + 1} 에폭 뒤 런타임이 끊겼다!")
    return p, hist


if __name__ == "__main__":
    (xtr, ytr), (xte, yte) = load()
    E = 4
    d = ckpt_dir("ckpt_numpy")

    print("(A) 끊김 없이")
    pA, hA = train(xtr, ytr, E)

    print("(B) 2 에폭 뒤 끊김 → 다시 실행")
    path = os.path.join(d, "ckpt.npz")
    if os.path.exists(path):
        os.remove(path)
    try:
        train(xtr, ytr, E, path, stop_after=2)
    except Disconnected as e:
        print("  !!", e)
    pB, hB = train(xtr, ytr, E, path, resume=True)
    same = all(np.array_equal(pA[k], pB[k]) for k in pA)
    print(f"  A 와 B 의 최종 가중치가 비트 단위까지 같은가? {same}")
    assert same and np.allclose(hA, hB)

    print("(C) 가중치만 저장(옵티마이저 상태 없음) → 이어서")
    pathC = os.path.join(d, "weights_only.npz")
    if os.path.exists(pathC):
        os.remove(pathC)
    try:
        train(xtr, ytr, E, pathC, stop_after=2, with_opt=False)
    except Disconnected:
        pass
    pC, hC = train(xtr, ytr, E, pathC, resume=True)
    diff = max(np.abs(pA[k] - pC[k]).max() for k in pA)
    print(f"  A 와 C 의 가중치 최대 차이 {diff:.3f}  (Adam 의 기억 m, v, t 가 사라졌다)")
    assert diff > 1e-3

    size = os.path.getsize(path)
    accA, accC = evaluate(pA, xte, yte), evaluate(pC, xte, yte)
    print(f"체크포인트 크기 {size / 1024:.0f} KB  |  테스트 정확도 A {accA * 100:.2f}%  C {accC * 100:.2f}%")
    np.save("_ckpt_numpy.npy", {"hA": hA, "hB": hB, "hC": hC, "diff": diff, "size": size, "accA": accA, "accC": accC})
