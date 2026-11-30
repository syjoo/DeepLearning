"""Step 6. 작은 파일 수천 개 vs 큰 파일 하나: 데이터를 Drive 에서 바로 읽지 말고, 묶어서 로컬로 복사하자.
실행: python step6_data_io.py    (내 PC 의 디스크에서 잰다. Drive 는 파일 하나마다 네트워크 왕복이 붙어 차이가 더 크다)
"""
import os, shutil, time, zipfile
import numpy as np
from data import load

N = 2000
if __name__ == "__main__":
    (x, y), _ = load()
    x = (x[:N] * 255).astype(np.uint8)
    d = "small_files"
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)

    t0 = time.perf_counter()
    for i in range(N):
        np.save(f"{d}/{i:05d}.npy", x[i])                   # 그림 한 장 = 파일 하나
    w_small = time.perf_counter() - t0
    t0 = time.perf_counter()
    np.savez("_one_file.npz", x=x, y=y[:N])                 # 전부 = 파일 하나
    w_one = time.perf_counter() - t0

    t0 = time.perf_counter()
    a = np.stack([np.load(f"{d}/{i:05d}.npy") for i in range(N)])
    r_small = time.perf_counter() - t0
    t0 = time.perf_counter()
    b = np.load("_one_file.npz")["x"]
    r_one = time.perf_counter() - t0
    assert np.array_equal(a, b)

    with zipfile.ZipFile("_small.zip", "w") as z:           # Colab 에서 흔한 방법: zip 하나를 Drive 에 두고
        for i in range(N):
            z.write(f"{d}/{i:05d}.npy")                     # 런타임에서 /content 로 복사 → 압축 풀기
    print(f"파일 {N}개 쓰기 {w_small:.2f}s  vs  하나로 쓰기 {w_one * 1000:.1f}ms")
    print(f"파일 {N}개 읽기 {r_small:.2f}s  vs  하나로 읽기 {r_one * 1000:.1f}ms  → {r_small / r_one:.0f}배")
    print(f"zip 하나 크기 {os.path.getsize('_small.zip') / 1024**2:.1f} MB (파일 {N}개)")
    np.save("_io.npy", {"w_small": w_small, "w_one": w_one, "r_small": r_small, "r_one": r_one})
    shutil.rmtree(d)
