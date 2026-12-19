"""실습 문제 5개 솔루션 (assert 로 검증)."""
import numpy as np, torch, torch.nn as nn

# ---- 문제 1. 합성곱의 출력 크기와 파라미터 수 ----
def out_size(n, k, pad=0, stride=1):
    return (n + 2 * pad - k) // stride + 1

assert out_size(28, 3) == 26 and out_size(28, 3, pad=1) == 28 and out_size(28, 5, stride=2) == 12
net = nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.MaxPool2d(2), nn.Conv2d(16, 32, 3, padding=1), nn.MaxPool2d(2))
assert net(torch.zeros(1, 1, 28, 28)).shape == (1, 32, 7, 7)
n1 = sum(p.numel() for p in nn.Conv2d(1, 16, 3).parameters())
assert n1 == 16 * 1 * 3 * 3 + 16 == 160                      # 같은 필터를 모든 위치에 재사용하므로 입력 크기와 무관
print("문제 1: 28→26(패딩 없음) / 28(패딩 1) / 12(5x5, stride 2), Conv2d(1,16,3) 파라미터", n1)

# ---- 문제 2. 불균형 데이터의 정밀도·재현율·F1 ----
# 1000명 중 이탈 50명. 모델 A: 전부 0.  모델 B: 이탈이라 한 60명 중 30명이 진짜.
def prf(tp, fp, fn):
    p = tp / (tp + fp) if tp + fp else 0.0; r = tp / (tp + fn) if tp + fn else 0.0
    return p, r, (2 * p * r / (p + r) if p + r else 0.0)

accA = 950 / 1000; accB = (1000 - 30 - 30 - 20) / 1000          # B: tp 30, fp 30, fn 20
assert prf(0, 0, 50) == (0.0, 0.0, 0.0) and accA == 0.95
pB, rB, fB = prf(30, 30, 20)
assert (pB, rB) == (0.5, 0.6) and abs(fB - 0.5454545) < 1e-6 and accB == 0.92
print(f"문제 2: A 정확도 {accA} F1 0 / B 정확도 {accB} 정밀도 {pB} 재현율 {rB} F1 {fB:.3f}  → 정확도는 A 가 높지만 쓸모 있는 건 B")

# ---- 문제 3. 시계열 분할: 창이 겹치지 않게 간격(gap) 두기 ----
def time_split_idx(n, L, H, test_frac=0.2):
    """창 i 는 날짜 [i, i+L+H) 를 쓴다. 학습 창의 마지막 날짜 < 시험 창의 첫 날짜 가 되도록 시험 시작 앞에 간격을 둔다."""
    n_win = n - L - H + 1
    t0 = int(n_win * (1 - test_frac))                         # 시험 창의 첫 번호
    train = np.arange(0, t0 - (L + H - 1))                    # 겹치는 L+H-1 개 창을 비운다
    test = np.arange(t0, n_win)
    return train, test

tr, te = time_split_idx(1000, 28, 7)
assert tr.max() + 28 + 7 - 1 < te.min() and len(tr) + 34 + len(te) == 1000 - 35 + 1     # 날짜가 한 칸도 겹치지 않는다
print(f"문제 3: 학습 창 {len(tr)}개 / 시험 창 {len(te)}개, 학습 마지막 날짜 {tr.max() + 34} < 시험 첫 날짜 {te.min()}")

# ---- 문제 4. 위치 정보가 없으면 순서를 모른다 ----
rng = np.random.default_rng(0)
E = rng.normal(size=(5, 8)); W = rng.normal(size=(8, 8))
f = lambda ids, pe: (np.tanh(E[ids] @ W + (pe if pe is not None else 0))).mean(0)     # 평균 풀링으로 문장 요약
pe = rng.normal(size=(4, 8))                                                      # 위치마다 다른 벡터
a, b = [0, 1, 2, 3], [3, 2, 1, 0]
assert np.allclose(f(a, None), f(b, None)) and not np.allclose(f(a, pe), f(b, pe))
print("문제 4: 위치 정보 없이 평균하면 순서를 바꿔도 같은 요약, 위치 벡터를 더하면 달라진다")

# ---- 문제 5. 데이터의 모양으로 출발점 고르기 ----
def recommend(kind):
    table = {"image": "합성곱 신경망(CNN) — 위치 찾기·분할이면 YOLO/DETR, U-Net/SAM 같은 구조 출력 모델",
             "text": "Transformer (사전학습 모델 미세조정; 자료 검색이 필요하면 RAG)",
             "tabular": "앙상블(XGBoost/LightGBM)과 MLP 를 모두 시험, 로지스틱 회귀를 기준선으로",
             "timeseries": "기준선(seasonal naive) 먼저, 그다음 GRU/LSTM/TCN, 길면 Transformer 계열"}
    if kind not in table:
        raise ValueError(f"모르는 데이터 종류: {kind}")
    return table[kind]

assert "CNN" in recommend("image") and "Transformer" in recommend("text")
assert "XGBoost" in recommend("tabular") and "seasonal naive" in recommend("timeseries")
try:
    recommend("audio"); raise AssertionError
except ValueError:
    pass
print("문제 5: 네 가지 데이터 종류 모두 추천, 모르는 종류는 ValueError")
print("\n모든 assert 통과")
