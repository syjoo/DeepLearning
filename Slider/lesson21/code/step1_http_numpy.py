"""Step 1: 웹 프레임워크 없이, 파이썬 표준 라이브러리만으로 '모델 서비스'를 만든다.
  ① 추론 코드(Predictor)를 서버와 분리 ② http.server 로 /health, /predict ③ 요청 보내기 ④ 모델을 요청마다 읽으면 얼마나 느린가
"""
import json, threading, time, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import numpy as np
from data import load
from inference import MAX_BYTES, Predictor, BadInput, TooLarge
from common_test import png_bytes

MODEL = Predictor()                         # ← 서버가 시작될 때 딱 한 번 읽는다


class Handler(BaseHTTPRequestHandler):
    def _send(self, code, body):
        raw = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        if self.path == "/health":
            self._send(200, {"status": "ok", "model_version": MODEL.version})
        else:
            self._send(404, {"error": "없는 주소"})

    def do_POST(self):
        if self.path != "/predict":
            return self._send(404, {"error": "없는 주소"})
        try:
            n = int(self.headers.get("Content-Length", 0))
        except ValueError:
            return self._send(400, {"error": "Content-Length 가 숫자가 아니다"})
        if n > MAX_BYTES:                                         # 본문을 읽기 전에 거부 (읽는 순간 메모리를 쓴다)
            return self._send(413, {"error": f"파일이 너무 크다 ({n} B > {MAX_BYTES} B)"})
        try:
            self._send(200, MODEL.predict_bytes(self.rfile.read(n)))
        except TooLarge as e:
            self._send(413, {"error": str(e)})                    # 너무 큼 → 413
        except BadInput as e:
            self._send(400, {"error": str(e)})                    # 사용자 잘못 → 400
        except Exception:
            self._send(500, {"error": "서버 내부 오류"})            # 우리 잘못 → 500 (내부 메시지는 숨긴다)

    def log_message(self, *a):
        pass                                                     # 요청마다 찍히는 로그 끄기


def call(url, data=None):
    req = urllib.request.Request(url, data=data, method="POST" if data is not None else "GET")
    try:
        with urllib.request.urlopen(req) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read())


if __name__ == "__main__":
    srv = ThreadingHTTPServer(("127.0.0.1", 0), Handler)          # 포트 0 = 빈 포트 자동 선택. 127.0.0.1 = 내 컴퓨터에서만
    base = f"http://127.0.0.1:{srv.server_address[1]}"
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    (_, _), (xte, yte) = load()

    print("== ② 요청 보내기 ==")
    print("GET  /health  ", call(base + "/health"))
    code, out = call(base + "/predict", png_bytes(xte[0]))
    print("POST /predict ", code, out, "| 정답:", int(yte[0]))
    print("POST 이미지 아님", call(base + "/predict", b"hello"))
    print("GET  /nothing ", call(base + "/nothing"))
    try:                                                       # 서버는 본문을 읽지 않고 413 을 보낸다. 클라이언트가 보내던 중이면 연결이 끊겨 보일 수 있다
        print("POST 3 MB     ", call(base + "/predict", b"0" * (3 * 1024 * 1024)), "(본문을 읽기 전에 Content-Length 로 거부)")
    except OSError as e:
        print("POST 3 MB      413 을 보낸 뒤 연결을 닫았다:", type(e).__name__, "(본문을 읽지 않고 거부)")

    print("\n== ③ 서비스를 거쳐도 같은 답인가 (시험 1000장) ==")
    direct = MODEL.predict_array(xte[:1000]).argmax(1)
    via = np.array([call(base + "/predict", png_bytes(x))[1]["prediction_index"] for x in xte[:1000]])
    print(f"직접 호출과 같은 예측 비율 {np.mean(direct == via):.4f}   서비스 정확도 {np.mean(via == yte[:1000]):.4f}")

    print("\n== ④ 모델을 한 번 읽기 vs 요청마다 읽기 (200회, ms/요청) ==")
    imgs = [png_bytes(x) for x in xte[:200]]
    t = time.perf_counter()
    for b in imgs:
        MODEL.predict_bytes(b)
    once = (time.perf_counter() - t) / 200 * 1000
    t = time.perf_counter()
    for b in imgs:
        Predictor().predict_bytes(b)                              # 나쁜 예: 요청마다 파일에서 읽는다
    each = (time.perf_counter() - t) / 200 * 1000
    t = time.perf_counter()
    for b in imgs:
        call(base + "/predict", b)
    http = (time.perf_counter() - t) / 200 * 1000
    print(f"한 번 읽기 {once:.2f}   요청마다 읽기 {each:.2f}   (HTTP 왕복 포함 {http:.2f})   → 요청마다 읽으면 {each / once:.1f}배")
    srv.shutdown()
