"""Step 1. 모델 저장의 기본 (NumPy). 가중치 = 이름 붙은 배열들의 모음. 저장 → 불러오기 → '똑같은 답'인지 확인.
  ① npz 로 저장/복원 (비트까지 같은가)  ② 가중치만으로는 부족한 것: 구조·전처리  ③ float16 으로 줄이면
실행: python step1_save_numpy.py
"""
import os
import numpy as np
from data import load
from mlp_numpy import init, forward, fit, evaluate

if __name__ == "__main__":
    (xtr, ytr), (xte, yte) = load()
    p = init(seed=0)
    fit(p, xtr[:20000], ytr[:20000], epochs=3, log=False)
    ref = forward(p, xte)[0]
    print(f"학습 완료: 시험 정확도 {evaluate(p, xte, yte):.4f}")

    # ① 저장 → 불러오기 → 같은 입력에 같은 출력
    np.savez("_w.npz", **p)                                   # 이름 → 배열 (W1, b1, W2, b2)
    with np.load("_w.npz") as z:
        q = {k: z[k] for k in z.files}
    same = np.array_equal(forward(q, xte)[0], ref)
    print(f"① 복원한 모델의 출력이 원본과 비트까지 같은가: {same}   (파일 {os.path.getsize('_w.npz') / 1e3:.0f} KB)")
    assert same

    # ② 가중치 파일에는 '구조'와 '전처리'가 없다: 은닉 크기를 틀리게 가정하면?
    bad = init(seed=0, hidden=64)
    try:
        bad["W1"][:] = q["W1"]
    except ValueError as e:
        print("② 구조가 다르면 오류:", str(e)[:70])
    print("   구조는 배열 모양에서 읽어 낼 수 있다:", {k: v.shape for k, v in q.items()})
    a255, aT, a1 = (evaluate(q, xte * 255, yte), evaluate(q, xte.transpose(0, 2, 1), yte), evaluate(q, 1 - xte, yte))
    print(f"   전처리가 다르면: 정상 {evaluate(q, xte, yte):.4f} | ÷255 를 잊음 {a255:.4f} | 그림을 눕힘(전치) {aT:.4f} | 흑백 반전 {a1:.4f}")
    print("   ÷255 를 잊어도 조금만 떨어지는 것은 ReLU MLP 의 성질(편향이 작으면 크기에 거의 비례)이다. 모델마다 다르므로 믿지 말고 기록한다")
    assert aT < 0.5 and a1 < 0.5

    # ③ float16 으로 저장하면 크기가 반이고, 답은 거의 같다
    np.savez("_w16.npz", **{k: v.astype(np.float16) for k, v in p.items()})
    with np.load("_w16.npz") as z:
        h = {k: z[k].astype(np.float32) for k in z.files}
    agree = float((forward(h, xte)[0].argmax(1) == ref.argmax(1)).mean())
    print(f"③ float16 저장: {os.path.getsize('_w16.npz') / 1e3:.0f} KB, 예측이 원본과 같은 비율 {agree:.4f}, 정확도 {evaluate(h, xte, yte):.4f}")
    assert os.path.getsize("_w16.npz") < 0.6 * os.path.getsize("_w.npz") and agree > 0.99
    for f in ("_w.npz", "_w16.npz"):
        os.remove(f)
