"""Step 1 (비전, NumPy): 이미지에는 '공간 구조'가 있다.
  ① 합성 이미지에서 합성곱(conv2d)을 직접 구현해 결함이 '있는가'와 '어디에 있는가'를 구한다 (분류 vs 위치 찾기)
  ② 픽셀 위치를 섞으면 MLP 는 영향이 없다 → MLP 는 공간 구조를 쓰지 않는다
"""
import numpy as np
from data import load
import mlp_numpy as M


def conv2d(img, k):
    """img (H,W), k (kh,kw) → 'valid' 상호상관 (딥러닝의 합성곱). 모든 위치에서 k 와 겹치는 부분을 곱해 더한다."""
    kh, kw = k.shape
    H, W = img.shape
    out = np.zeros((H - kh + 1, W - kw + 1), np.float32)
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = (img[i:i + kh, j:j + kw] * k).sum()
    return out


def make_part(rng, defect_at=None, n=32):
    """부품 표면: 완만한 밝기 변화 + 잡음. defect_at=(y,x) 이면 그 자리에 작은 밝은 흠집(3x3)."""
    yy, xx = np.mgrid[0:n, 0:n]
    img = 0.5 + 0.1 * np.sin(xx / 6) + rng.normal(0, 0.02, (n, n))
    if defect_at:
        y, x = defect_at
        img[y:y + 3, x:x + 3] += 0.5
    return img.astype(np.float32)


# 흠집 검출 필터: 가운데는 +, 둘레는 −  (주변보다 밝은 작은 점에 강하게 반응). 합이 0 이라 '완만한 밝기'에는 반응하지 않는다
K = np.full((5, 5), -1 / 16, np.float32); K[1:4, 1:4] = 1 / 9; K -= K.mean()

if __name__ == "__main__":
    rng = np.random.default_rng(0)
    print("== ① 합성곱으로 '있는가'와 '어디에'를 구한다 (32x32 부품 표면) ==")
    ok, err = 0, []
    resp_good = [conv2d(make_part(rng), K).max() for _ in range(100)]                 # 정상 100장의 최대 반응
    thr = max(resp_good) * 1.2                                                         # 정상의 최대 반응보다 조금 높게
    for _ in range(100):
        y, x = rng.integers(2, 27, 2)
        r = conv2d(make_part(rng, (y, x)), K)
        py, px = np.unravel_index(r.argmax(), r.shape)
        detected = r.max() > thr
        ok += detected
        err.append(abs(py + 2 - (y + 1)) + abs(px + 2 - (x + 1)))                      # 출력 칸 → 입력 위치(+2), 흠집 중심 = +1
    print(f"정상 100장 최대 반응 {max(resp_good):.3f} → 문턱값 {thr:.3f}")
    print(f"흠집 100장 중 검출 {ok}장, 위치 오차(맨해튼 거리) 평균 {np.mean(err):.2f} 칸, 최대 {max(err)} 칸")
    print(f"정상 100장 중 오검출 {sum(v > thr for v in resp_good)}장")
    print("→ 분류는 '있다/없다' 한 숫자, 위치 찾기는 '출력도 공간 구조(좌표)'다")

    print("\n== ② 픽셀 위치를 섞으면? (Fashion-MNIST, NumPy MLP, 3에폭) ==")
    (xtr, ytr), (xte, yte) = load()
    perm = np.random.default_rng(1).permutation(784)                                    # 모든 그림에 같은 섞기 규칙
    shuf = lambda a: a.reshape(len(a), -1)[:, perm].reshape(-1, 28, 28)
    res = {}
    for name, f in [("원래 그림", lambda a: a), ("픽셀 섞은 그림", shuf)]:
        p = M.init(seed=0, hidden=128)
        M.fit(p, f(xtr), ytr, epochs=3, seed=0, log=False)
        res[name] = M.evaluate(p, f(xte), yte)
        print(f"{name:<12} 시험 정확도 {res[name]:.4f}")
    print("→ MLP 는 픽셀을 '그냥 784개의 숫자'로 본다: 섞어도 (거의) 같다. 공간 구조를 쓰지 않는다 (CNN 은 Step 2)")
