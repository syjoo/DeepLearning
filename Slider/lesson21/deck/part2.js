// 2교시: FastAPI + TorchScript (원본 Listing 21.1)
const { C } = require("./lib");
const { table } = require("./helpers");

module.exports = function part2(d, pres) {
  d.section("2교시", "FastAPI 로 배포하기", "원본 Listing 21.1 읽기 · 실행해 보니 · 고친 api.py · TorchScript 서빙 · uvicorn · 상태 코드 · async def", "2교시 시작. 질문: 원본 코드를 그대로 복사해 실행하면 잘 돌아갈까?");

  {
    const s = d.slide("FastAPI 가 대신 해 주는 일", { tag: "2교시 · 개념" });
    d.card(s, { x: 0.6, y: 1.55, w: 3.9, h: 2.7, fill: C.tealL, title: "요청 검증", tColor: C.teal, size: 15, body: "file 이 없으면 알아서 422 로 답한다. 타입 힌트(UploadFile)만 쓰면 된다. Step 1 에서 손으로 쓴 분기가 줄어든다." });
    d.card(s, { x: 4.7, y: 1.55, w: 3.9, h: 2.7, fill: C.orangeL, title: "자동 문서 /docs", tColor: C.orange, size: 15, body: "코드에서 만든 웹 페이지로 파일을 올려 바로 시험해 볼 수 있다. 프런트엔드 개발자와 약속을 공유하기 쉽다." });
    d.card(s, { x: 8.8, y: 1.55, w: 3.9, h: 2.7, fill: C.purpleL, title: "동시 처리", tColor: C.purple, size: 15, body: "async def 는 이벤트 루프에서, 일반 def 는 스레드 풀에서 돌린다. 어느 쪽을 쓰느냐가 성능을 가른다 (Step 4 ③)." });
    d.bullets(s, [
      "추론 서비스에 어울리는 이유: 가볍고, PyTorch · PIL · NumPy 와 그대로 섞어 쓴다 (원본 133쪽)",
      "FastAPI 는 '규칙을 적는 틀'이고, 실제로 포트를 열고 요청을 받는 서버 프로그램은 uvicorn 이다",
      "이미지를 받는 UploadFile 은 python-multipart 가 필요하다 (없으면 정의하는 순간 RuntimeError)",
    ], { x: 0.6, y: 4.6, w: 12.1, h: 2.2, size: 16, gap: 8 });
  }

  {
    const s = d.slide("원본 Listing 21.1 읽기", { tag: "2교시 · 원본" });
    d.code(s, [
      "device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')",
      "model = torch.jit.load('cnn_scripted.pt', map_location=device)   # 시작할 때 한 번",
      "model.eval()",
      "transform = transforms.Compose([Grayscale(), Resize((28, 28)), ToTensor()])",
      "app = FastAPI()",
      "",
      "@app.post('/predict/')",
      "async def predict(file: UploadFile = File(...)):",
      "    try:",
      "        image = Image.open(BytesIO(await file.read())).convert('RGB')",
      "        x = transform(image).unsqueeze(0).to(device)             # (1,1,28,28)",
      "        with torch.no_grad():",
      "            probs = torch.softmax(model(x), dim=1)",
      "            pred_idx = probs.argmax(dim=1).item()",
      "            confidence = probs.max(dim=1).item()                 # ← ?",
      "        return JSONResponse(content={'prediction_index': pred_idx,",
      "            'label': LABELS[pred_idx], 'confidence': round(confidence, 4)})",
      "    except Exception as e:",
      "        return JSONResponse(status_code=400, content={'error': str(e)})",
    ], { x: 0.6, y: 1.45, w: 9.0, h: 5.4, size: 10.5, title: "original_api.py (원본 그대로)" });
    d.explain(s, ["구조는 Step 1 과 같다: 시작할 때 모델 로드 → 요청마다 전처리·추론·응답", "map_location: GPU 에서 저장한 파일을 GPU 없는 서버에서 열 때 필요하다", "no_grad: 기울기를 기록하지 않아 메모리를 아낀다", "원본의 구조는 타당하다. 그런데 이 코드를 실제로 실행해 보면? (다음 장)"], { x: 9.8, y: 1.45, w: 2.9, h: 5.4, title: "읽는 법", size: 12 });
  }

  {
    const s = d.slide("원본 코드를 그대로 실행해 보면", { tag: "2교시 · 실행 확인" });
    d.code(s, [
      "c0 = TestClient(original_api.app)",
      "c0.post('/predict/', files=...)                    # 정상 이미지 (정답 9: Ankle boot)",
      "→ 400 {'error': \"'torch.return_types.max' object has no attribute 'item'\"}",
      "",
      "c0.post('/predict/', files=... b'hello' ...)       # 이미지가 아닌 파일",
      "→ 400 {'error': 'cannot identify image file <_io.BytesIO object at 0x0000019DB62467A0>'}",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.4, size: 12, title: "step3 ① 실행 결과" });
    d.explain(s, ["정상 이미지에도 400 이 나온다. probs.max(dim=1) 은 (값, 위치) 묶음을 돌려주므로 .item() 이 없다. 서비스가 한 번도 성공하지 못한다 (고치는 법은 실습 문제 1)", "서버 잘못(코드 버그)인데 400(보낸 사람 잘못)으로 답한다: 모든 예외를 400 으로 뭉뚱그린 결과다", "오류 메시지에 파이썬 객체 주소 같은 내부 정보가 그대로 나간다"], { x: 0.6, y: 4.05, w: 12.1, h: 2.8, title: "해석" });
    s.addNotes("원본 PDF 133~135쪽 Listing 21.1 을 글자 그대로 옮겨 실행했다. torch 2.5.1, fastapi 0.168.3. 원본 본문은 'complete implementation' 이라고 하지만 confidence 줄에서 반드시 실패한다.");
  }

  {
    const s = d.slide("원본의 문제를 정리하면", { tag: "2교시 · 원본 검토" });
    table(s, ["원본", "문제", "고친 방법"], [
      ["probs.max(dim=1).item()", "AttributeError (실행 확인). 항상 실패", "probs[0, i] 로 꺼내기"],
      ["except Exception → 400", "서버 버그도 '보낸 사람 잘못'으로 보이고, 내부 메시지가 노출된다 (실행 확인)", "400/413/500 구분, 500 은 로그에만"],
      ["async def + 동기 추론", "추론하는 동안 서버가 다른 요청을 못 받을 수 있다 (실행 확인, Step 4 ③)", "일반 def"],
      ["업로드 크기·화소 제한 없음", "거대한 파일로 메모리를 소모시킬 수 있다", "본문 크기(Content-Length)·디코딩 단계 검사 (413). 진짜 한도는 앞단 프록시에서"],
      ["--host 0.0.0.0 --reload", "같은 네트워크의 모든 기기에 공개. reload 는 개발용", "127.0.0.1, reload 는 개발 때만"],
      ["Gunicorn 을 'WSGI 서버'로 소개", "FastAPI 는 ASGI 앱. uvicorn 워커로 쓴다 (gunicorn -k uvicorn.workers.UvicornWorker)", "uvicorn --workers (슬라이드 24)"],
    ], { x: 0.6, y: 1.4, w: 12.1, colW: [3.1, 5.9, 3.1], fontSize: 12, rowH: 0.6 });
    d.text(s, "원본의 큰 방향(모델 한 번 로드, 입력 전처리, no_grad, 장치 맞추기)은 옳다. 코드와 몇 가지 설명을 고쳐야 실제로 동작하고 안전하다.", { x: 0.6, y: 6.4, w: 12.1, h: 0.5, size: 14, bold: true, color: C.teal });
  }

  {
    const s = d.slide("Step 3 ②: 고친 api.py", { tag: "2교시 · 실습 api.py" });
    d.code(s, [
      "model = torch.jit.load(MODEL_PATH, map_location=device)   # 시작할 때 한 번",
      "model.eval()",
      "app = FastAPI(title='Fashion-MNIST classifier', version=MODEL_VERSION)",
      "",
      "@app.get('/health')",
      "def health(): return {'status': 'ok', 'model_version': MODEL_VERSION, 'device': str(device)}",
      "",
      "@app.post('/predict')",
      "def predict(file: UploadFile = File(...)):",
      "    raw = file.file.read(MAX_BYTES + 1)             # 한도보다 1 바이트 더 읽어 초과를 안다",
      "    try:   a = decode_image(raw)                    # Step 2 와 같은 전처리",
      "    except TooLarge as e: raise HTTPException(413, str(e))",
      "    except BadInput as e: raise HTTPException(400, str(e))",
      "    try:",
      "        x = torch.from_numpy(a)[None, None].to(device)",
      "        with torch.no_grad(): probs = torch.softmax(model(x), dim=1)[0]",
      "        i = int(probs.argmax())",
      "        return {'prediction_index': i, 'label': LABELS[i],",
      "                'confidence': round(float(probs[i]), 4), 'model_version': MODEL_VERSION}",
      "    except Exception:",
      "        log.exception('추론 실패'); raise HTTPException(500, '서버 내부 오류')",
    ], { x: 0.6, y: 1.45, w: 9.0, h: 5.4, size: 10.5, title: "api.py (간추림)" });
    d.explain(s, ["confidence 를 probs[i] 로 꺼내 버그를 없앴다", "def 로 선언: FastAPI 가 스레드 풀에서 돌린다", "전처리는 NumPy 서버와 같은 decode_image → 두 서버가 같은 규칙을 쓴다", "오류는 400/413/500 으로 나누고, 500 은 로그에만 남긴다. 본문이 너무 크면 해석 전에 413(미들웨어, 간략판: 진짜 한도는 앞단에)", "경로·버전은 환경 변수(MODEL_PATH, MODEL_VERSION)로 바꿀 수 있다"], { x: 9.8, y: 1.45, w: 2.9, h: 5.4, title: "고친 점", size: 12 });
  }

  {
    const s = d.slide("Step 3 ③: TestClient 로 확인", { tag: "2교시 · 실행 결과" });
    table(s, ["요청", "상태", "응답"], [
      ["POST /predict (정상 이미지)", { text: "200", options: { align: "center" } }, "Ankle boot, confidence 0.9047, model_version cnn-1"],
      ["file 을 안 보냄", { text: "422", options: { align: "center" } }, "{'detail': [{'type': 'missing', 'loc': ['body','file'] ...}]} (FastAPI 자동)"],
      ["이미지 아닌 파일 (hello)", { text: "400", options: { align: "center" } }, "이미지를 읽을 수 없다: UnidentifiedImageError"],
      ["3000×3000 그림", { text: "413", options: { align: "center" } }, "그림이 너무 크다 (3000x3000)"],
      ["2 MB 초과 파일", { text: "413", options: { align: "center" } }, "파일이 너무 크다 (2097153 B > 2097152 B)"],
      ["GET /nothing  ·  GET /predict", { text: "404 · 405", options: { align: "center" } }, "Not Found · Method Not Allowed"],
    ], { x: 0.6, y: 1.4, w: 12.1, colW: [3.8, 1.3, 7.0], fontSize: 12, rowH: 0.45 });
    d.explain(s, ["/docs 는 200, /openapi.json 의 경로는 /health 와 /predict", "시험 500장을 서비스로 보낸 결과가 TorchScript 모델을 직접 호출한 결과와 같은 비율 1.0000, 서비스 정확도 0.9100 (500장 기준)", "TestClient 는 서버를 켜지 않고도 요청을 보내 준다. 자동화 시험(pytest)에 쓴다"], { x: 0.6, y: 5.3, w: 12.1, h: 1.6, title: "해석", size: 12 });
  }

  {
    const s = d.slide("TorchScript 모델을 서빙할 때 주의할 점", { tag: "2교시 · 개념" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 2.4, fill: C.tealL, title: "원본의 안정성 팁 (옳다)", tColor: C.teal, size: 14, body: "· model.eval(): 추론 모드 (Dropout·BatchNorm)\n· torch.no_grad(): 메모리 절약\n· 요청마다 로드하지 않기\n· map_location: GPU 에서 저장한 파일을 CPU 에서 열기" });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 2.4, fill: C.orangeL, title: "map_location (실행으로 확인)", tColor: C.orange, size: 14, body: "GPU 에서 저장한 TorchScript 파일을 GPU 를 숨긴 환경(CUDA_VISIBLE_DEVICES=-1)에서 열면: map_location 없이는 'No CUDA GPUs are available' 로 실패, map_location=cpu 는 성공. 입력과 모델은 같은 장치에 둔다." });
    d.card(s, { x: 0.6, y: 4.2, w: 5.9, h: 2.6, fill: C.redL, title: "TorchScript 는 이미 제거되었다", tColor: C.red, size: 14, body: "Docker 에서 최신 CPU torch(2.16.0)를 설치했더니 torch.jit.load 와 torch.jit.script 가 없어 서버가 시작하지 못했다 (실행 확인). 이 수업은 2.5.1 로 고정했다. 새 서비스는 torch.export 나 ONNX + onnxruntime 을 쓴다 (Lesson 20 Step 3)." });
    d.card(s, { x: 6.8, y: 4.2, w: 5.9, h: 2.6, fill: C.purpleL, title: "모델 파일도 코드다", tColor: C.purple, size: 14, body: "TorchScript 파일은 zip + pickle 형식이다. 출처를 모르는 .pt 를 서버에서 열지 않는다 (Lesson 20). 배포 파이프라인이 만든 파일의 sha256 을 확인한다 (Step 5 ②)." });
  }

  {
    const s = d.slide("서버 켜기: uvicorn (원본 Listing 21.2)", { tag: "2교시 · 개념" });
    d.code(s, [
      "uvicorn api:app --host 127.0.0.1 --port 8000              # 내 컴퓨터에서만 접속 (이 수업의 기본)",
      "uvicorn api:app --host 0.0.0.0 --port 8000 --reload       # 원본 그대로: 개발용",
      "→ http://127.0.0.1:8000/docs  에서 파일을 올려 시험",
    ], { x: 0.6, y: 1.4, w: 12.1, h: 1.45, size: 13, title: "터미널 (api:app = api.py 파일의 app 변수)" });
    table(s, ["옵션", "뜻", "주의"], [
      ["--host 127.0.0.1", "내 컴퓨터에서만 접속", "개발·시험의 기본"],
      ["--host 0.0.0.0", "모든 네트워크 카드에서 접속 허용", "같은 와이파이의 누구나 접속 가능. 인증 없이 열지 않는다. 컨테이너 안에서는 필요"],
      ["--reload", "코드가 바뀌면 서버를 다시 시작", "개발용. 켜 두면 모델을 다시 읽고 느려진다 (원본도 운영에서는 끄라고 한다)"],
      ["--workers N", "프로세스를 N 개 띄워 동시 요청 처리", "프로세스마다 모델을 따로 읽어 메모리가 N 배. 이 모델에서는 2~4개로 늘려도 처리량이 그대로였다 (Step 4 ②)"],
    ], { x: 0.6, y: 3.0, w: 12.1, colW: [2.6, 3.9, 5.6], fontSize: 12, rowH: 0.55 });
    d.text(s, "오타 주의: 원본 PDF 의 'api : app −−host' 는 조판 때문에 공백이 들어간 것이다. 실제 명령은 api:app --host 이다.", { x: 0.6, y: 6.5, w: 12.1, h: 0.4, size: 12, color: C.muted });
  }

  {
    const s = d.slide("Step 4: 진짜 서버를 켜서 재 본다 (uvicorn + requests)", { tag: "2교시 · 실행 결과 step4_uvicorn_live.py" });
    d.code(s, [
      "첫 응답 200 {'prediction_index': 9, 'label': 'Ankle boot', 'confidence': 0.9047, 'model_version': 'cnn-1'}",
      "지연 시간(ms)  중앙값 1.8   95% 2.2   최대 270.4   (첫 요청 41.1)",
      "서비스 정확도(200장) 0.915",
      "",
      "동시에 보내기: 클라이언트 8개, 요청 160개",
      "워커 1개: 0.20초  → 초당 819건",
      "워커 2개: 0.22초  → 초당 729건    워커 4개: 0.19초  → 초당 850건",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.4, size: 13, title: "python step4_uvicorn_live.py (서버는 CPU 만 사용)" });
    d.explain(s, ["지연 시간은 평균이 아니라 중앙값과 95% 로 말한다 (실습 문제 3). 평균은 느린 요청을 숨긴다", "첫 요청이 느린(41 ms) 것은 처음 한 번의 준비 작업 때문으로 보인다. 서비스를 켠 뒤 미리 한 번 호출해 두는 '워밍업'을 한다", "초당 800건 안팎은 클라이언트와 서버가 같은 PC 에 있고 모델이 작은 경우다. 워커를 2~4개로 늘려도 빨라지지 않았다: 요청 하나가 약 2 ms 로 짧아 병목이 모델이 아니라 클라이언트·HTTP 처리라서다. 워커는 추론이 오래 걸릴 때 효과가 있다", "서버는 CPU 만 쓰게 했다. 반복하면 값이 달라진다 (앞선 실행: 중앙값 1.6 ms, 초당 954건). 최대 270 ms 는 가끔 생기는 느린 요청의 예다"], { x: 0.6, y: 4.05, w: 12.1, h: 2.8, title: "해석", size: 13 });
  }

  {
    const s = d.slide("async def 안에서 기다리면 서버가 멈춘다", { tag: "2교시 · 실측" });
    d.box(s, "async def 안의 time.sleep(0.2) × 8 요청: 1.62 초", { x: 0.6, y: 1.55, w: 7.9, h: 1.1, fill: C.redL, size: 17, bold: true });
    d.box(s, "0.21 초", { x: 0.6, y: 2.95, w: 1.0, h: 1.1, fill: C.greenL, size: 16, bold: true });
    d.text(s, "일반 def 안의 time.sleep(0.2) × 8 요청", { x: 1.8, y: 3.3, w: 6.5, h: 0.5, size: 16, bold: true });
    d.text(s, "× 7.7", { x: 8.8, y: 1.7, w: 2.5, h: 0.8, size: 34, bold: true, color: C.red });
    d.bullets(s, [
      "측정: async_demo.py 의 두 주소에 동시에 8개 요청. 0.2 초 걸리는 일은 추론의 대역이다 (time.sleep)",
      "async def 는 이벤트 루프 하나에서 돈다. 그 안에서 CPU 를 오래 쓰는 동기 코드(model(x))를 부르면 다른 요청이 줄을 선다 → 8 × 0.2 = 1.6 초",
      "일반 def 는 FastAPI 가 스레드 풀에서 돌려서 동시에 처리된다 → 0.2 초",
      "규칙: 안에서 await 를 쓸 일이 있고 그 외는 가벼울 때만 async def. 모델 추론은 일반 def",
      "원본은 async def 안에서 await file.read() 와 model(x) 를 함께 쓴다. 이 모델은 1 ms 라 눈에 안 띄지만 큰 모델에서는 병목이다",
    ], { x: 0.6, y: 4.3, w: 12.1, h: 2.6, size: 15, gap: 6 });
  }

  {
    const s = d.slide("2교시 확인 질문", { tag: "2교시 · 정리" });
    d.bullets(s, [
      "① 원본 Listing 21.1 을 그대로 실행하면 정상 이미지에도 400 이 나온다. 원인과 고치는 법은?",
      "② 서버 버그를 400 으로 돌려주면 어떤 문제가 생기는가?",
      "③ FastAPI 와 uvicorn 은 각각 무엇을 하는가?",
      "④ --host 0.0.0.0 은 언제 필요하고, 왜 조심해야 하는가?",
      "⑤ 모델 추론 엔드포인트를 async def 대신 def 로 쓰는 이유는?",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 4.3, size: 19, gap: 14 });
    d.text(s, "답: ①max(dim=1) 은 (값, 위치) 묶음 → probs[0,i] ②보낸 사람이 고치려 하고, 모니터링이 버그를 못 본다 ③규칙을 적는 틀 / 포트를 열고 요청을 받는 서버 ④컨테이너·외부 공개, 같은 네트워크 누구나 접속 ⑤이벤트 루프가 막힌다", { x: 0.6, y: 6.0, w: 12.1, h: 0.9, size: 13, color: C.muted });
  }
};
