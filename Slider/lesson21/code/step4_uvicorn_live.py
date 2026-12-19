"""Step 4: 진짜 서버를 띄운다 (uvicorn, 127.0.0.1). 별도 프로세스로 켜고 HTTP 로 요청해 지연 시간·동시 요청·async/def 를 잰다.
서버는 CPU 만 쓰게 하고(배포 환경의 흔한 모양) 한 번 켠 서버를 재사용한다.  PC 마다 값이 다르다.
"""
import concurrent.futures as cf, os, subprocess, sys, time
import numpy as np
import requests
from data import load
from common_test import png_bytes

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8765


def start(app, port=PORT, workers=1):
    try:
        requests.get(f"http://127.0.0.1:{port}/", timeout=0.5)
        raise RuntimeError(f"포트 {port} 를 이미 다른 서버가 쓰고 있다")      # 남은 서버의 응답을 내 서버 것으로 착각하지 않게
    except requests.ConnectionError:
        pass
    env = dict(os.environ, CUDA_VISIBLE_DEVICES="-1", PYTHONIOENCODING="utf-8")
    p = subprocess.Popen([sys.executable, "-m", "uvicorn", app, "--host", "127.0.0.1", "--port", str(port), "--workers", str(workers),
                          "--log-level", "warning"], cwd=HERE, env=env)
    base = f"http://127.0.0.1:{port}"
    for _ in range(100):                                   # 서버가 모델을 읽는 동안 기다린다
        try:
            requests.get(base + "/openapi.json", timeout=0.5); return p, base
        except requests.RequestException:
            time.sleep(0.3)
    p.terminate(); raise RuntimeError("서버가 켜지지 않았다")


def stop(p):
    if os.name == "nt":                                    # Windows: terminate() 는 감독 프로세스만 끝내 워커가 남는다 → 내가 띄운 트리째 종료
        subprocess.run(["taskkill", "/T", "/F", "/PID", str(p.pid)], capture_output=True)
    else:
        p.terminate()
    p.wait(10)


def burst(fn, n, workers):
    t = time.perf_counter()
    with cf.ThreadPoolExecutor(workers) as ex:
        list(ex.map(lambda _: fn(), range(n)))
    return time.perf_counter() - t


if __name__ == "__main__":
    (_, _), (xte, yte) = load()
    imgs = [png_bytes(x) for x in xte[:200]]
    post = lambda base, b: requests.post(base + "/predict", files={"file": ("a.png", b, "image/png")})

    print("== ① 요청 한 번씩 (200회 연속) ==")
    p, base = start("api:app")
    try:
        t0 = time.perf_counter(); r = post(base, imgs[0]); first = (time.perf_counter() - t0) * 1000
        print("첫 응답", r.status_code, r.json())
        lat = []
        for b in imgs:
            t = time.perf_counter(); r = post(base, b); lat.append((time.perf_counter() - t) * 1000)
        lat = np.array(lat)
        print(f"지연 시간(ms)  중앙값 {np.median(lat):.1f}   95% {np.percentile(lat, 95):.1f}   최대 {lat.max():.1f}   (첫 요청 {first:.1f})")
        ok = np.mean([post(base, png_bytes(x)).json()["prediction_index"] == y for x, y in zip(xte[:200], yte[:200])])
        print(f"서비스 정확도(200장) {ok:.3f}")
        print("\n== ② 동시에 보내기: 클라이언트 8개, 요청 160개 ==")
        t = burst(lambda: post(base, imgs[0]), 160, 8)
        print(f"워커 1개: {t:.2f}초  → 초당 {160 / t:.0f}건   ")
    finally:
        stop(p)
    for n in (2, 4):
        p, base = start("api:app", workers=n)
        try:
            for _ in range(8):
                post(base, imgs[0])                                # 워커마다 워밍업
            t = burst(lambda: post(base, imgs[0]), 160, 8)
            print(f"워커 {n}개: {t:.2f}초  → 초당 {160 / t:.0f}건")
        finally:
            stop(p)

    print("\n== ③ async def 안에서 기다리면? (0.2초 걸리는 일 8개를 동시에 요청) ==")
    p, base = start("async_demo:app", port=PORT + 1)
    try:
        for name in ("blocking_async", "plain_def"):
            t = burst(lambda: requests.get(f"{base}/{name}"), 8, 8)
            print(f"/{name:<15}{t:.2f}초   (이상적으로 한 번에 처리하면 0.2초, 한 줄로 서면 1.6초)")
    finally:
        stop(p)
