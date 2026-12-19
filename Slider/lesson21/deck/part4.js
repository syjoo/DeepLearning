// 마무리: 원본 검토 · 실습 문제 · 솔루션
const { C } = require("./lib");
const { table } = require("./helpers");

module.exports = function part4(d, pres) {
  d.section("마무리", "원본 검토 · 실습 문제 · 솔루션", "원본 자료의 보완점 · 직접 풀어 보는 문제 5개 · 풀이와 코드 검증", "원본 검토 결과를 보여 주고, 문제를 푼 뒤 솔루션으로 확인한다.");

  {
    const s = d.slide("원본 검토: 코드와 내용", { tag: "원본 검토" });
    table(s, ["원본의 내용", "문제", "이 자료의 처리"], [
      ["probs.max(dim=1).item()", "AttributeError. 정상 입력에도 항상 실패 (실행 확인)", "probs[0, i] (실습 문제 1)"],
      ["except Exception → 400, str(e)", "서버 버그가 400 으로 나가고 내부 정보 노출 (실행 확인)", "400/413/500 구분"],
      ["async def 안에서 동기 추론", "동시 요청이 줄을 선다 (0.2 초 × 8 → 1.62 초, 실행 확인)", "일반 def"],
      ["업로드 제한 없음", "큰 파일·거대한 그림으로 자원 소모 가능 (5 MB 본문·3000×3000 그림은 413 확인)", "Content-Length·디코딩 검사. 진짜 한도는 앞단 프록시"],
      ["--host 0.0.0.0 --reload", "외부 공개 + 개발용 옵션", "127.0.0.1, 운영에서는 reload 끄기"],
      ["'Gunicorn 같은 WSGI 서버'", "FastAPI 는 ASGI. gunicorn 은 uvicorn 워커로 쓴다 (Windows 에서는 gunicorn 미지원)", "uvicorn --workers 또는 uvicorn 워커 (슬라이드 24)"],
      ["UploadFile 사용", "python-multipart 미설치 시 RuntimeError (실행 확인)", "설치 안내 추가"],
      ["TorchScript 를 기본 형식으로 사용", "torch 2.16 에서는 torch.jit.load 가 아예 없다 (Docker 에서 실행 확인)", "torch 버전 고정, torch.export·ONNX 대안"],
    ], { x: 0.6, y: 1.45, w: 12.1, colW: [3.3, 5.5, 3.3], fontSize: 11, rowH: 0.55 });
    s.addNotes("원본의 큰 방향(모델을 한 번 로드, 입력 전처리 일치, no_grad, 장치 일치, 서비스의 인터페이스·장치·안정성을 생각하라)은 타당하다. 코드는 위 항목을 보완해야 실제로 동작·안전하다.");
  }

  {
    const s = d.slide("이 자료의 한계", { tag: "원본 검토" });
    d.bullets(s, [
      "Render, Hugging Face Spaces, ngrok, 클라우드 VM(계정 필요), Gunicorn, Celery, Ray Serve 는 실행하지 않았다. 일반적인 설명이다. Docker 는 로컬 이미지 빌드·실행까지만 했고 외부 배포는 하지 않았다",
      "uvicorn --workers 2·4개를 측정했으나 이 작은 모델에서는 처리량이 늘지 않았다 (초당 729·850건 vs 1개 819건). 추론이 오래 걸리는 큰 모델·다중 CPU 에서의 효과는 확인하지 않았다",
      "지연 시간(중앙값 1.6~1.8 ms)과 처리량(초당 800~950건)은 클라이언트와 서버가 같은 PC 에 있고 모델이 작은 경우의 값이다. 수치는 실행할 때마다 달라진다",
      "자동 반전은 합성으로 뒤집은 그림에서만 확인했다. 실제 사진에서의 성능은 확인하지 않았다",
      "서비스 정확도는 시험 앞 200~1000장 기준이다. 전체 1만 장의 값이 아니다 (NumPy MLP 전체 0.8524)",
      "컨테이너는 CPU torch 2.5.1 로 시험했다. GPU 컨테이너(NVIDIA 런타임)는 시험하지 않았다",
      "본문 크기 검사는 Content-Length 만 본다 (chunked 전송은 못 막는다). 실제 한도는 nginx 같은 앞단에서 건다",
      "TorchScript 제거는 torch 2.16.0+cpu 에서 확인했다. 어느 버전부터인지는 확인하지 않았다 (폐기 예정 2.10 은 Lesson 16 인용)",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 5.2, size: 16, gap: 10 });
  }

  {
    const s = d.slide("실습 문제 5개", { tag: "실습 문제" });
    d.bullets(s, [
      "① 원본의 confidence 오류가 나는 이유를 보이고, 세 가지 방법으로 고쳐라",
      "② 상위 3개 후보와 확률을 돌려주는 함수 top3 를 Predictor 위에 만들어라",
      "③ 지연 시간이 [10 ms × 95개, 500 ms × 5개] 일 때 평균·중앙값·95%·99% 를 구하고 왜 평균만 보면 안 되는지 설명하라",
      "④ /health 와 /ready 를 나눠라. 모델을 읽는 중에는 /ready 가 503 이어야 한다",
      "⑤ 같은 사용자가 10초에 3번까지만 요청할 수 있는 제한기(RateLimiter)를 만들어라 (초과는 429)",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 5.0, size: 19, gap: 16 });
  }

  {
    const s = d.slide("솔루션 ① ② ③", { tag: "실습 문제 · practice_solutions.py" });
    d.code(s, [
      "probs.max(dim=1).item()                  # AttributeError: max(dim=1) 은 (값, 위치) 묶음",
      "probs.max().item() == probs.max(dim=1).values.item() == probs[0, probs.argmax(1).item()].item()   # 세 방법 모두 0.6652",
      "",
      "idx = np.argsort(-p)[:3];  [{'label': LABELS[i], 'prob': round(float(p[i]), 4)} for i in idx]",
      "# 문제 2: Ankle boot 0.8584 / Sneaker 0.1165 / Sandal 0.0237",
      "",
      "lat = np.array([10.0]*95 + [500.0]*5)",
      "# 문제 3: 평균 34.5 / 중앙값 10.0 / 95% 34.5 (보간) / 99% 500.0",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.3, size: 12, title: "assert 통과" });
    d.explain(s, ["max(dim=1) 은 값과 위치를 함께 돌려준다. 값만 필요하면 .values", "top-k 는 확률을 내림차순으로 정렬해 앞 k 개를 꺼낸다", "평균 34.5 ms 는 '대부분 10 ms, 가끔 500 ms'라는 사실을 숨긴다. 95% 는 선형 보간 때문에 34.5 가 되고, 99% 에서 느린 꼬리(500 ms)가 보인다. 사용자가 느끼는 최악은 꼬리다"], { x: 0.6, y: 4.95, w: 12.1, h: 1.9, title: "해석", size: 13 });
  }

  {
    const s = d.slide("솔루션 ④ ⑤", { tag: "실습 문제 · practice_solutions.py" });
    d.code(s, [
      "state = {'model': None}                          # 모델을 읽는 중에는 None",
      "@app.get('/health')  def health(): return {'status': 'alive'}",
      "@app.get('/ready')",
      "def ready():",
      "    if state['model'] is None: raise HTTPException(503, '모델을 아직 읽는 중')",
      "    return {'status': 'ready'}",
      "",
      "class RateLimiter:",
      "    def allow(self, who):",
      "        q = [t for t in self.log.get(who, []) if now - t < self.window]   # 창 안의 요청만",
      "        ok = len(q) < self.limit;  q += [now] if ok else [];  self.log[who] = q;  return ok",
      "# 3회/10초: [True, True, True, False], 다른 사용자는 별개, 10.5 초 뒤에는 다시 허용",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.9, size: 12, title: "assert 통과" });
    d.explain(s, ["/health 는 프로세스가 살아 있는지, /ready 는 요청을 받을 수 있는지를 말한다. 로드밸런서는 /ready 가 200 일 때만 요청을 보낸다", "제한 초과는 429. 실제 서비스는 사용자 식별과 공유 저장소(Redis 등)가 더 필요하다 (이 예시는 한 프로세스용)"], { x: 0.6, y: 5.45, w: 12.1, h: 1.45, title: "해석", size: 12 });
  }
};
