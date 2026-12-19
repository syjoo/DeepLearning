"""Lesson 22 시계열 공통: 합성 일별 수요 데이터, 창(window) 만들기, 시간 순서 분할."""
import numpy as np

L, H = 28, 7                                                # 과거 28일을 보고 다음 7일을 예측


def make(n=1500, seed=0):
    r = np.random.default_rng(seed); t = np.arange(n)
    weekly = np.array([0, -2, -3, -1, 2, 8, 6.0])[t % 7]    # 주말에 수요가 높다
    yearly = 5 * np.sin(2 * np.pi * t / 365)                # 느린 계절성
    promo = (r.random(n) < 0.03) * r.uniform(8, 15, n)      # 드문 판촉 급등
    shift = 10 * (t > 1200)                                 # 시험 구간에서 수준이 올라가는 변화(분포 변화)
    return (50 + 0.01 * t + weekly + yearly + promo + shift + r.normal(0, 1.5, n)).astype(np.float32)


def windows(s):
    """s → (입력 (N, L), 목표 (N, H)). 창 i 는 s[i:i+L] 로 s[i+L:i+L+H] 를 맞춘다."""
    N = len(s) - L - H + 1
    idx = np.arange(L + H)[None, :] + np.arange(N)[:, None]
    w = s[idx]
    return w[:, :L], w[:, L:]


def time_split(s, test=300, val=150):
    """시간 순서대로: [학습 | 검증 | 시험]. 창이 구간 경계를 넘어 미래를 훔쳐보지 않도록 구간별로 따로 만든다."""
    a, b = len(s) - test - val, len(s) - test
    return s[:a], s[a - L:b], s[b - L:]              # 검증·시험 구간 앞에 과거 L 일을 붙여 첫 창을 만든다

mae = lambda p, y: float(np.abs(p - y).mean())
