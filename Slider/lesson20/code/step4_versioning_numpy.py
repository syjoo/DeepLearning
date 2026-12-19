"""Step 4. 버전 관리 (NumPy): 버전 폴더 + manifest.json + sha256.
  ① v1.0.0 저장  ② 같은 버전 덮어쓰기 거부  ③ 불러오기(검증)  ④ 파일이 1바이트만 바뀌어도 감지  ⑤ 'latest' 는 숫자 순서
실행: python step4_versioning_numpy.py
"""
import json, shutil
import numpy as np
from data import load
from mlp_numpy import init, fit, evaluate, forward
from modelstore import save_version, load_version, versions

ROOT, NAME = "_store", "fashion-mlp"
CLASSES = ["티셔츠", "바지", "스웨터", "드레스", "코트", "샌들", "셔츠", "운동화", "가방", "앵클부츠"]


def train_and_save(version, epochs, seed, hidden=128, n=20000):
    (xtr, ytr), (xte, yte) = load()
    p = init(seed=seed, hidden=hidden)
    fit(p, xtr[:n], ytr[:n], epochs=epochs, seed=seed, log=False)
    hyper = {"epochs": epochs, "seed": seed, "hidden": hidden, "n_train": n, "batch": 64, "optimizer": "Adam(lr=1e-3)"}
    metrics = {"test_acc": round(evaluate(p, xte, yte), 4)}
    arch = {"sizes": [784, hidden, 10], "preprocess": "x/255, shape (B,28,28)", "classes": CLASSES}
    return save_version(ROOT, NAME, version, p, hyper, metrics, arch), p, metrics


if __name__ == "__main__":
    shutil.rmtree(ROOT, ignore_errors=True)
    d, p, m = train_and_save("1.0.0", epochs=2, seed=0)
    print("① 저장:", d, m)
    print(open(f"{d}/manifest.json", encoding="utf-8").read()[:420], "...")
    try:
        save_version(ROOT, NAME, "1.0.0", p, {}, {}, {})
    except FileExistsError as e:
        print("② 덮어쓰기 거부:", str(e)[:50], "…")
    q, man = load_version(ROOT, NAME)
    assert all(np.array_equal(p[k], q[k]) for k in p) and man["metrics"] == m
    print("③ 검증 후 불러오기 성공, 가중치 동일")
    path = f"{d}/weights.npz"
    raw = bytearray(open(path, "rb").read()); raw[len(raw) // 2] ^= 1            # 1비트만 뒤집는다
    open(path, "wb").write(bytes(raw))
    try:
        load_version(ROOT, NAME)
        raise AssertionError("변조가 감지되어야 한다")
    except ValueError as e:
        print("④ 변조 감지:", str(e)[:60], "…")
    shutil.rmtree(ROOT)
    for v in ("1.9.0", "1.10.0", "1.2.0"):
        save_version(ROOT, NAME, v, p, {}, {}, {})
    print("⑤ 버전 순서:", versions(ROOT, NAME), "| 문자열 정렬이라면:", sorted(["1.9.0", "1.10.0", "1.2.0"]))
    assert versions(ROOT, NAME)[-1] == "1.10.0"
    shutil.rmtree(ROOT)
