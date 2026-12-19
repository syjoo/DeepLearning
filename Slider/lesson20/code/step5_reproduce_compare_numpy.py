"""Step 5. 재현·비교·롤백 (NumPy). 'manifest 만 보고 같은 모델을 다시 만들 수 있는가?'
  ① 기록된 하이퍼파라미터·시드로 다시 학습 → 같은 가중치  ② 시드가 다르면  ③ 버전 비교 표  ④ 시험 성능이 좋은 쪽을 올리고(promote) 되돌리기(rollback)
실행: python step5_reproduce_compare_numpy.py
"""
import json, os, shutil
import numpy as np
from data import load
from mlp_numpy import init, fit
from modelstore import load_version, versions, save_version
from step4_versioning_numpy import train_and_save, ROOT, NAME

if __name__ == "__main__":
    shutil.rmtree(ROOT, ignore_errors=True)
    train_and_save("1.0.0", epochs=2, seed=0)
    train_and_save("1.1.0", epochs=4, seed=0)
    train_and_save("1.2.0", epochs=4, seed=1, hidden=64)

    p, man = load_version(ROOT, NAME, "1.1.0")
    h = man["hyper"]
    (xtr, ytr), _ = load()
    again = init(seed=h["seed"], hidden=h["hidden"]); fit(again, xtr[:h["n_train"]], ytr[:h["n_train"]], epochs=h["epochs"], seed=h["seed"], batch=h["batch"], log=False)
    same = all(np.array_equal(p[k], again[k]) for k in p)
    print(f"① manifest 대로 다시 학습한 v1.1.0 의 가중치가 저장본과 비트까지 같은가: {same}")
    assert same
    other = init(seed=7, hidden=h["hidden"]); fit(other, xtr[:h["n_train"]], ytr[:h["n_train"]], epochs=h["epochs"], seed=7, log=False)
    print(f"② 시드만 다르면 가중치가 다르다: 최대 차이 {np.abs(p['W1'] - other['W1']).max():.3f}")
    assert not np.array_equal(p["W1"], other["W1"])

    print("③ 버전 비교")
    print(f"   {'버전':8s} {'에폭':>4s} {'은닉':>4s} {'시드':>4s} {'시험 정확도':>10s}   만든 날짜 (UTC)")
    rows = []
    for v in versions(ROOT, NAME):
        m = load_version(ROOT, NAME, v)[1]
        rows.append((v, m["metrics"]["test_acc"]))
        print(f"   v{v:7s} {m['hyper']['epochs']:>4d} {m['hyper']['hidden']:>4d} {m['hyper']['seed']:>4d} {m['metrics']['test_acc']:>10.4f}   {m['created']}")
    best = max(rows, key=lambda r: r[1])[0]
    # ④ 'production' 표지: 가중치 복사가 아니라 어떤 버전인지 가리키는 작은 파일만 바꾼다
    ptr = os.path.join(ROOT, NAME, "production.json")
    json.dump({"version": best}, open(ptr, "w")); print(f"④ production → v{best}")
    json.dump({"version": "1.0.0"}, open(ptr, "w")); print("   문제 발생 → 롤백: production → v1.0.0 (파일 한 줄만 바뀌고 모델 파일은 그대로)")
    assert json.load(open(ptr))["version"] == "1.0.0" and best != "1.0.0"
    assert os.path.exists(os.path.join(ROOT, NAME, f"v{best}", "weights.npz"))
    shutil.rmtree(ROOT)
