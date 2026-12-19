"""Lesson 23 공통: 합성 '고객 이메일 의도 분류' 데이터와 NumPy 소프트맥스 분류기.

원본의 사례(고객 이메일에서 의도를 찾는 시스템)를 가장 작게 줄인 것이다.
- 의도 4개: 환불 / 배송 / 계정 / 제품 문의
- 이메일 = 단어 번호의 목록. 의도마다 '공식 어휘' 12개, '구어체 어휘' 6개를 가진다.
- 구어체(informal) 작성자는 전체의 10 % 이고, 구어체 어휘를 많이 쓴다 (공정성 실습용).
- oov(out-of-vocabulary): 학습 때 없던 새 단어. 시간이 지나 말투가 바뀌는 상황(드리프트)을 흉내 낸다.
"""
import numpy as np

INTENTS = ["환불", "배송", "계정", "제품문의"]
K = len(INTENTS)
N_FORMAL, N_INFORMAL, N_FILLER = 12, 6, 40
V = K * (N_FORMAL + N_INFORMAL) + N_FILLER         # 어휘 크기 112 (+ OOV 칸 1개)
OOV = V                                            # 모르는 단어는 번호 V 로 센다
F_DIM = V + 1


def _formal(k):   return np.arange(k * N_FORMAL, (k + 1) * N_FORMAL)
def _informal(k): return K * N_FORMAL + np.arange(k * N_INFORMAL, (k + 1) * N_INFORMAL)
FILLER = np.arange(K * (N_FORMAL + N_INFORMAL), V)


def make_emails(n, seed, informal_rate=0.10, oov_rate=0.0, mix=None):
    """반환: X (n, F_DIM) 단어 개수, y 의도, g 말투(0 공식 / 1 구어체).
    oov_rate: 의도 단어 중 '처음 보는 단어'로 바뀌는 비율. mix: 의도별 비율(기본 균등)."""
    rng = np.random.default_rng(seed)
    y = rng.choice(K, n, p=mix)
    g = (rng.random(n) < informal_rate).astype(int)
    X = np.zeros((n, F_DIM))
    for i in range(n):
        for _ in range(rng.integers(8, 15)):                     # 단어 8~14 개
            r = rng.random()
            if r < 0.50:                                         # 내 의도의 단어
                pool = _informal(y[i]) if (g[i] and rng.random() < 0.7) else _formal(y[i])
                w = rng.choice(pool)
                if rng.random() < oov_rate: w = OOV              # 새 말투: 모르는 단어
            elif r < 0.60:                                       # 다른 의도의 단어 (헷갈리게)
                w = rng.choice(_formal(rng.choice(np.delete(np.arange(K), y[i]))))
            else:                                                # 아무 말
                w = rng.choice(FILLER)
            X[i, w] += 1
    return X, y, g


def softmax(z):
    z = z - z.max(1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(1, keepdims=True)


def fit(X, y, seed=0, epochs=200, lr=0.5, l2=1e-5, sample_w=None):
    """소프트맥스 회귀 (NumPy 경사하강법). 가중치 W (F_DIM, K), b (K,) 를 돌려준다."""
    rng = np.random.default_rng(seed)
    W = rng.normal(0, 0.01, (X.shape[1], K)); b = np.zeros(K)
    Y = np.eye(K)[y]
    sw = np.ones(len(X)) if sample_w is None else np.asarray(sample_w, float)
    sw = sw / sw.sum()                                           # 표본 가중치 (합 1)
    Xn = X / X.sum(1, keepdims=True)                             # 길이로 나눠 비율로
    for _ in range(epochs):
        G = (softmax(Xn @ W + b) - Y) * sw[:, None]              # 가중 평균 교차엔트로피의 기울기
        W -= lr * (Xn.T @ G + l2 * W) * 20                       # 20: 입력이 비율(작은 값)이라 키운 학습률
        b -= lr * G.sum(0) * 20
    return W, b


def predict_proba(W, b, X):
    return softmax(X / X.sum(1, keepdims=True) @ W + b)


def accuracy(P, y): return float((P.argmax(1) == y).mean())
