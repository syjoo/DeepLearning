"""Step 1 (NumPy): 재현성과 버전 기록 — '반복할 수 없으면 믿을 수 없다'."""
import hashlib, json, time, pathlib
import numpy as np
from common import *

RUNS = pathlib.Path("runs"); RUNS.mkdir(exist_ok=True)


def sha(*arrays_or_text):
    """데이터·설정의 지문(해시). 한 글자만 달라도 완전히 다른 값이 나온다."""
    h = hashlib.sha256()
    for a in arrays_or_text:
        h.update(a.tobytes() if isinstance(a, np.ndarray) else str(a).encode())
    return h.hexdigest()[:12]


def train_and_log(cfg, tag):
    X, y, g = make_emails(cfg["n_train"], cfg["data_seed"])
    Xv, yv, _ = make_emails(2000, 99)
    W, b = fit(X, y, seed=cfg["init_seed"], epochs=cfg["epochs"], lr=cfg["lr"])
    acc = accuracy(predict_proba(W, b, Xv), yv)
    rec = {"time": time.strftime("%Y-%m-%d %H:%M:%S"), "tag": tag, "config": cfg,
           "config_hash": sha(json.dumps(cfg, sort_keys=True)), "data_hash": sha(X, y),
           "weights_hash": sha(W, b), "val_acc": round(acc, 4)}
    with open(RUNS / "log.jsonl", "a", encoding="utf-8") as f:                 # 한 줄 = 한 번의 실험
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")
    return rec, (W, b)


print("== ① 같은 설정을 두 번 돌린다 ==")
cfg = dict(n_train=4000, data_seed=1, init_seed=0, epochs=300, lr=0.5)
r1, w1 = train_and_log(cfg, "run-A"); r2, w2 = train_and_log(cfg, "run-A-again")
print(f"가중치 해시  {r1['weights_hash']}  {r2['weights_hash']}   같은가? {r1['weights_hash'] == r2['weights_hash']}")
assert r1["weights_hash"] == r2["weights_hash"]                                 # 비트 단위로 같다

print("\n== ② 시드 하나만 바꾼다 (초기값) ==")
r3, _ = train_and_log({**cfg, "init_seed": 1}, "run-B")
print(f"가중치 해시  {r3['weights_hash']}   설정 해시 {r3['config_hash']} (①은 {r1['config_hash']})")
print(f"검증 정확도  ①{r1['val_acc']}  ②{r3['val_acc']}   → 정확도는 (거의) 같아도 가중치는 다르다. 시드를 기록하고, 가중치 해시로 '같은 모델인가'를 확인한다")

print("\n== ③ 데이터가 조금 바뀌면 지문이 바뀐다 ==")
X, y, _ = make_emails(4000, 1); X2 = X.copy(); X2[0, 0] += 1                    # 단어 하나를 고침
print(f"원본 {sha(X, y)}  한 칸 수정 {sha(X2, y)}  → '어떤 데이터로 학습했는가'를 추적한다")
assert sha(X, y) != sha(X2, y)

print("\n== ④ 실험 기록 읽기: 어떤 설정이 어떤 결과를 냈나 ==")
for line in open(RUNS / "log.jsonl", encoding="utf-8").readlines()[-3:]:
    r = json.loads(line); print(f"{r['tag']:<12} cfg={r['config_hash']} data={r['data_hash']} acc={r['val_acc']}")
print("\n→ MLflow 같은 도구가 하는 일의 핵심이 이 몇 줄이다: 설정·데이터·결과를 한 줄로 묶어 남긴다 (MLflow 는 실행하지 않았다)")
