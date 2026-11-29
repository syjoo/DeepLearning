"""실습 문제 5개 솔루션. 실행: python practice_solutions.py"""
import math, os
import numpy as np
from mlp_numpy import init
from step3_checkpoint_numpy import save_atomic

# 문제 1. 체크포인트 크기 -------------------------------------------------------
n = sum(v.size for v in init().values())
w_only = n * 4                                   # float32 = 4 바이트
full = 3 * w_only                                # 가중치 + Adam 의 m, v
print(f"문제 1: 파라미터 {n:,}개 → 가중치만 {w_only:,} B ({w_only / 1024:.0f} KB), Adam 포함 {full:,} B ({full / 1024:.0f} KB)")
assert n == 101770 and w_only == 407080 and full == 1221240

# 문제 2. 세션 시간 계획 ----------------------------------------------------------
epoch_min, total_epochs, session_min = 25, 30, 12 * 60
per_session = session_min // epoch_min           # 한 세션에서 끝까지 저장되는 에폭
sessions = math.ceil(total_epochs / per_session)
lost = session_min - per_session * epoch_min     # 끊길 때 날아가는 '하다 만' 시간
print(f"문제 2: 세션당 {per_session} 에폭, 세션 {sessions}번, 세션 끝에 잃는 시간 {lost}분")
assert (per_session, sessions, lost) == (28, 2, 20)

# 문제 3. 교재의 손실 출력 고치기 -----------------------------------------------
batch_losses = np.full(938, 0.5); batch_losses[-1] = 0.9       # 마지막 묶음(32장)만 손실이 큰 경우
sizes = np.full(938, 64); sizes[-1] = 60000 - 937 * 64
book = batch_losses.sum()                                      # 교재: total_loss 를 그대로 출력
mean_batch = batch_losses.mean()
mean_sample = (batch_losses * sizes).sum() / sizes.sum()
print(f"문제 3: 교재 출력 {book:.1f} | 묶음 평균 {mean_batch:.5f} | 표본 평균 {mean_sample:.5f}")
assert sizes[-1] == 32 and math.isclose(book, 469.4) and mean_sample < mean_batch

# 문제 4. 원자적 저장 -------------------------------------------------------------
path = "_atomic_test.npz"
save_atomic(path, w=np.array([1.0, 2.0]))
class Boom(Exception): pass
orig = np.savez
def broken(file, **kw):                          # 저장 '도중에' 끊김 흉내: 반쯤 쓰고 실패
    open(file, "wb").write(b"half")
    raise Boom
np.savez = broken
try:
    save_atomic(path, w=np.array([9.0, 9.0]))
except Boom:
    pass
finally:
    np.savez = orig
print("문제 4: 저장 도중 실패 후 파일 내용", np.load(path)["w"])
assert np.array_equal(np.load(path)["w"], [1.0, 2.0])
for f in (path, path + ".tmp.npz"):
    if os.path.exists(f):
        os.remove(f)

# 문제 5. 중앙값으로 재기 ---------------------------------------------------------
ts = np.array([0.120, 0.031, 0.030, 0.029, 0.032])            # 첫 번째는 준비 운동(느림)
print(f"문제 5: 평균 {ts.mean() * 1000:.1f} ms, 중앙값 {np.median(ts) * 1000:.1f} ms, 첫 값 제외 평균 {ts[1:].mean() * 1000:.1f} ms")
assert np.isclose(ts.mean(), 0.0484) and np.isclose(np.median(ts), 0.031)
print("모든 풀이가 맞습니다 ✔")
