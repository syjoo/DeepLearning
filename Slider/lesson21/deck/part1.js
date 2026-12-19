// 표지 · 로드맵 · 1교시: 모델에서 서비스로 (NumPy)
const path = require("path");
const { C, FONT, IMG } = require("./lib");
const { table } = require("./helpers");

module.exports = function part1(d, pres) {
  {
    const s = pres.addSlide(); d.n += 1; s.background = { color: C.paper };
    s.addText("Lesson 21", { x: 0.9, y: 1.3, w: 11, h: 0.7, fontFace: FONT, fontSize: 28, bold: true, color: C.teal, margin: 0 });
    s.addText("Basic Industrial Deployment", { x: 0.9, y: 2.0, w: 11.8, h: 1.0, fontFace: FONT, fontSize: 42, bold: true, color: C.ink, margin: 0 });
    s.addText("학습한 모델을 '파일'에서 누구나 호출할 수 있는 '서비스'로 만든다", { x: 0.9, y: 3.1, w: 11.5, h: 0.6, fontFace: FONT, fontSize: 24, color: C.teal, bold: true, margin: 0 });
    s.addText("REST API · HTTP · JSON · FastAPI · TorchScript · uvicorn · 전처리 · 오류 처리 · 배치 · 운영 점검", { x: 0.9, y: 3.8, w: 11.8, h: 0.5, fontFace: FONT, fontSize: 18, color: C.muted, margin: 0 });
    ["서비스 만들기", "FastAPI 로 배포", "운영하기"].forEach((t, i) => d.box(s, t, { x: 0.9 + i * 3.0, y: 4.8, w: 2.8, h: 0.7, fill: [C.tealL, C.orangeL, C.greenL][i], size: 18, bold: true }));
    s.addText("튜링랩 프로그래밍학원\nTuringLab. Programming Academy", { x: 0.9, y: 5.9, w: 6, h: 0.7, fontFace: FONT, fontSize: 14, color: C.ink, margin: 0 });
    s.addImage({ path: path.join(IMG, "logo.png"), x: 9.5, y: 6.0, w: 3.0, h: 3.0 * 118 / 756 });
    s.addNotes("오늘 3시간: 1교시 서비스의 구조와 HTTP, 표준 라이브러리만으로 만든 NumPy 모델 서비스, 전처리가 곧 입력 계약. 2교시 원본 Listing 21.1(FastAPI + TorchScript)을 실행해 오류를 찾고 고친다. 3교시 클라우드·Docker·성능·운영 점검. 수치는 강의자 PC 에서 측정했다.");
  }

  {
    const s = d.slide("오늘의 로드맵: 3교시 (50분 수업 + 10분 휴식) × 3", { tag: "OVERVIEW" });
    table(s, ["교시", "주제", "직접 해보는 것"], [
      [{ text: "1교시", options: { bold: true } }, "서비스란 · HTTP 와 JSON · 추론 코드 분리 · 모델은 한 번만 읽기 · 전처리 = 입력 계약", "Step 1, 2 (NumPy)"],
      [{ text: "2교시", options: { bold: true } }, "FastAPI · 원본 Listing 21.1 의 오류 · TorchScript 서빙 · uvicorn · 상태 코드 · async def", "Step 3, 4 (PyTorch)"],
      [{ text: "3교시", options: { bold: true } }, "클라우드 · Docker · 성능(배치) · 시작 시 모델 검증 · 운영 점검표", "Step 5 (NumPy), 실습 문제"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [1.3, 7.2, 3.6], fontSize: 16, rowH: 0.75 });
    d.bullets(s, [
      { t: "목표 ① 모델을 HTTP 요청에 답하는 서비스로 감싸고, 직접 호출과 같은 답이 나오는지 검증할 수 있다", b: true },
      "목표 ② 입력(전처리)·출력(JSON)·오류(상태 코드)를 약속(계약)으로 설계할 수 있다",
      "목표 ③ 배포 전에 점검할 안정성·성능·보안 항목을 말하고 직접 측정할 수 있다",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, size: 17, gap: 5 });
  }

  {
    const s = d.slide("준비물", { tag: "OVERVIEW" });
    d.code(s, [
      "pip install numpy pillow torch torchvision fastapi uvicorn python-multipart requests",
      "cd lesson21/code",
      "python train_export.py --cnn          # 서비스에 올릴 모델 두 개 만들기 (NumPy MLP, TorchScript CNN)",
      "python step1_http_numpy.py            # Step 1, 2, 5: NumPy 모델 (FastAPI 는 Step 5 만)",
      "python step3_fastapi_torch.py         # Step 3, 4: FastAPI + TorchScript",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.3, size: 13, title: "터미널" });
    d.explain(s, ["Step 1, 2, 5 는 NumPy 모델이다. GPU 가 필요 없다", "Step 3, 4 는 원본의 CNN(Lesson 20 Listing 20.6)을 TorchScript 로 저장해 쓴다", "UploadFile 을 쓰려면 python-multipart 가 필요하다. 없으면 코드를 정의하는 순간 RuntimeError (실행 확인, 원본에 설치 안내 없음)", "서버는 127.0.0.1(내 컴퓨터 안)에서만 연다. 외부 공개는 3교시에서 다룬다"], { x: 0.6, y: 4.0, w: 12.1, h: 2.8, title: "알아 둘 것" });
  }

  d.section("1교시", "모델에서 서비스로", "노트북 속 모델 · 요청과 응답(HTTP, JSON) · 추론 코드 분리 · 모델은 한 번만 읽는다 · 전처리 = 입력 계약", "1교시 시작. 질문: 학습한 모델을 친구가 쓰려면 친구에게 무엇을 줘야 하는가? 노트북과 가중치 파일을 주면 되는가?");

  {
    const s = d.slide("노트북 속의 모델과 서비스가 된 모델", { tag: "1교시 · 동기" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 3.0, fill: C.redL, title: "노트북 / 스크립트", tColor: C.red, size: 16, body: "· 쓰는 사람: 나 혼자\n· 실행: 필요할 때 셀을 직접 실행\n· 모델 로드: 실행할 때마다\n· 입력: 이미 준비된 배열\n· 파이썬이 있어야 쓸 수 있다" });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 3.0, fill: C.greenL, title: "서비스", tColor: C.green, size: 16, body: "· 쓰는 사람: 웹·앱·대시보드·IoT 기기\n· 실행: 항상 켜 두고 요청을 기다린다\n· 모델 로드: 시작할 때 한 번\n· 입력: 사용자가 보낸 파일 (믿을 수 없다)\n· HTTP 만 할 줄 알면 어떤 언어로도 쓴다" });
    d.box(s, "모델은 파일일 때는 '결과물'이고, 서비스가 되면 '시스템의 한 부분'이다 (원본 132~137쪽)", { x: 0.6, y: 4.9, w: 12.1, h: 0.9, fill: C.tealL, size: 19, bold: true });
    d.text(s, "이 수업의 순서: 먼저 프레임워크 없이 원리를 만들고(NumPy), 다음에 FastAPI + TorchScript(원본)로 같은 일을 하고, 마지막으로 운영을 점검한다.", { x: 0.6, y: 6.05, w: 12.1, h: 0.7, size: 16, color: C.muted });
    s.addNotes("원본의 핵심 문장: 'Deploying a deep learning model is not an afterthought - it is the moment the model becomes a system.'");
  }

  {
    const s = d.slide("요청 하나가 지나가는 길", { tag: "1교시 · 개념" });
    const y = 2.0;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 3.9, y: 1.6, w: 8.0, h: 2.0, fill: { color: C.white }, line: { color: C.teal, width: 1.5, dashType: "dash" }, rectRadius: 0.1 });
    s.addText("서버 (항상 켜져 있는 프로그램)", { x: 3.95, y: 1.62, w: 6, h: 0.3, fontFace: FONT, fontSize: 12, bold: true, color: C.teal, margin: 0 });
    d.box(s, "클라이언트\n웹 · 앱 · curl", { x: 0.6, y, w: 2.2, h: 1.2, fill: C.purpleL, size: 15, bold: true });
    d.box(s, "① 전처리\n디코딩, 흑백,\n28×28, ÷255", { x: 4.2, y, w: 2.2, h: 1.2, fill: C.orangeL, size: 14 });
    d.box(s, "② 추론\n모델(미리 읽어 둠)\n→ 확률", { x: 6.8, y, w: 2.2, h: 1.2, fill: C.tealL, size: 14 });
    d.box(s, "③ 후처리\n라벨 이름,\nJSON 만들기", { x: 9.4, y, w: 2.2, h: 1.2, fill: C.greenL, size: 14 });
    d.arrow(s, 2.8, 2.4, 4.2, 2.4); d.arrow(s, 6.4, 2.6, 6.8, 2.6); d.arrow(s, 9.0, 2.6, 9.4, 2.6);
    d.text(s, "HTTP 요청\n(이미지 파일)", { x: 2.75, y: 1.75, w: 1.4, h: 0.6, size: 11, align: "center", color: C.muted });
    d.arrow(s, 10.5, 3.2, 10.5, 4.0, C.green); d.arrow(s, 10.5, 4.0, 1.7, 4.0, C.green, 2); d.arrow(s, 1.7, 4.0, 1.7, 3.2, C.green);
    d.text(s, "HTTP 응답: 상태 코드 200 + JSON  {\"label\": \"Ankle boot\", \"confidence\": 0.8584}", { x: 1.0, y: 4.1, w: 10.6, h: 0.45, size: 13, align: "center", color: C.green, bold: true });
    d.bullets(s, [
      "모델 서비스 = '요청을 받는 프로그램' + '전처리·추론·후처리를 하는 함수'",
      "서버 코드와 추론 코드를 분리해 두면, 서버를 바꿔도(http.server → FastAPI) 추론 코드는 그대로 쓴다 (Step 1 ①)",
      "서버가 켜질 때 모델을 한 번 읽고, 요청마다 ①②③ 만 한다",
    ], { x: 0.6, y: 4.9, w: 12.1, h: 1.9, size: 16, gap: 6 });
  }

  {
    const s = d.slide("HTTP 최소 지식: 요청과 응답", { tag: "1교시 · 개념" });
    table(s, ["상태 코드", "뜻", "이 서비스에서 언제"], [
      [{ text: "200", options: { bold: true } }, "성공", "예측 결과를 돌려줄 때"],
      [{ text: "400", options: { bold: true } }, "잘못된 요청 (보낸 사람 잘못)", "이미지가 아닌 파일, 깨진 파일"],
      [{ text: "404 / 405", options: { bold: true } }, "없는 주소 / 허용되지 않는 방법", "/predict 를 GET 으로 부를 때"],
      [{ text: "413", options: { bold: true } }, "요청이 너무 큼", "업로드 2 MB 초과, 그림이 너무 큼"],
      [{ text: "422", options: { bold: true } }, "형식은 맞는데 필수 값이 없음 (FastAPI)", "file 항목을 아예 안 보냄"],
      [{ text: "429", options: { bold: true } }, "너무 자주 요청함", "사용량 제한 (실습 문제 5)"],
      [{ text: "500 / 503", options: { bold: true } }, "서버 잘못 / 지금은 받을 수 없음", "추론 중 예외 / 모델을 아직 읽는 중"],
    ], { x: 0.6, y: 1.45, w: 12.1, colW: [1.9, 5.2, 5.0], fontSize: 13, rowH: 0.42 });
    d.bullets(s, [
      "요청 = 메서드(GET: 읽기, POST: 보내기) + 주소(/predict) + 본문(파일)",
      "응답 = 상태 코드 + 본문(JSON). 4xx 는 '보낸 사람', 5xx 는 '서버' 잘못이라고 알려 준다",
    ], { x: 0.6, y: 5.75, w: 12.1, h: 1.1, size: 15, gap: 4 });
  }

  {
    const s = d.slide("서비스의 약속(계약): 입력 · 출력 · 오류", { tag: "1교시 · 설계" });
    d.code(s, [
      "POST /predict          본문: 이미지 파일 (PNG/JPEG, 2 MB 이하)",
      "",
      "200  {\"prediction_index\": 9, \"label\": \"Ankle boot\", \"confidence\": 0.8584, \"model_version\": \"1.0.0\"}",
      "400  {\"error\": \"이미지를 읽을 수 없다: UnidentifiedImageError\"}      # 보낸 사람이 고칠 수 있는 오류",
      "413  {\"error\": \"파일이 너무 크다 (...)\"}",
      "500  {\"error\": \"서버 내부 오류\"}                                     # 자세한 내용은 서버 로그에만",
      "",
      "GET  /health           {\"status\": \"ok\", \"model_version\": \"1.0.0\"}",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.1, size: 12, title: "계약 (Step 1 의 실제 응답)" });
    d.explain(s, ["응답 JSON 에 model_version 을 넣는다. 문제가 생기면 '어느 모델이 답했나'를 알아야 한다 (Lesson 20 의 버전 관리)", "오류는 사람이 읽는 메시지(error)와 상태 코드를 함께 준다. 서버 내부 정보(경로, 객체 주소)는 숨긴다", "원본은 confidence 와 label 을 함께 돌려준다 (원본 134~135쪽). 우리는 모델 버전을 더했다"], { x: 0.6, y: 4.75, w: 12.1, h: 2.1, title: "설계 이유" });
  }

  {
    const s = d.slide("Step 1 ①: 추론 코드를 서버에서 분리한다 (inference.py)", { tag: "1교시 · 실습 inference.py" });
    d.code(s, [
      "class Predictor:",
      "    def __init__(self, folder):              # 서버가 켜질 때 한 번",
      "        self.manifest = json.load(open(folder + '/manifest.json'))",
      "        with np.load(folder + '/weights.npz', allow_pickle=False) as z:",
      "            self.p = {k: z[k] for k in z.files}",
      "    def predict_array(self, x):              # (B,28,28) → 확률 (B,10)",
      "        a = x.reshape(len(x), -1)",
      "        h = np.maximum(a @ self.p['W1'] + self.p['b1'], 0)",
      "        return softmax(h @ self.p['W2'] + self.p['b2'])",
      "    def predict_bytes(self, raw):            # 파일 바이트 → 응답 JSON",
      "        probs = self.predict_array(decode_image(raw)[None])[0]",
      "        i = int(probs.argmax())",
      "        return {'prediction_index': i, 'label': LABELS[i],",
      "                'confidence': round(float(probs[i]), 4), ...}",
    ], { x: 0.6, y: 1.45, w: 8.4, h: 5.3, size: 11, title: "inference.py (간추림)" });
    d.explain(s, ["__init__ 에서 가중치를 읽어 self.p 에 보관 → 요청마다 읽지 않는다", "allow_pickle=False: 파일에 코드가 숨어 있어도 실행되지 않는다 (Lesson 20)", "predict_array 는 Lesson 16 의 forward 와 같은 행렬 곱이다 (웹과 무관)", "predict_bytes 가 원본의 /predict/ 가 돌려주는 JSON 모양을 만든다", "웹 서버는 이 클래스를 부르기만 한다 → 테스트와 교체가 쉽다"], { x: 9.2, y: 1.45, w: 3.5, h: 5.3, title: "코드 읽는 법" });
  }

  {
    const s = d.slide("Step 1 ②: 표준 라이브러리 http.server 로 서비스 만들기", { tag: "1교시 · 실습 step1_http_numpy.py" });
    d.code(s, [
      "MODEL = Predictor()                              # 서버가 시작될 때 딱 한 번",
      "",
      "class Handler(BaseHTTPRequestHandler):",
      "    def do_GET(self):                            # GET /health",
      "        if self.path == '/health': self._send(200, {'status': 'ok', 'model_version': MODEL.version})",
      "        else: self._send(404, {'error': '없는 주소'})",
      "    def do_POST(self):                           # POST /predict",
      "        raw = self.rfile.read(int(self.headers.get('Content-Length', 0)))",
      "        try:    self._send(200, MODEL.predict_bytes(raw))",
      "        except TooLarge as e: self._send(413, {'error': str(e)})",
      "        except BadInput as e: self._send(400, {'error': str(e)})      # 보낸 사람 잘못",
      "        except Exception:     self._send(500, {'error': '서버 내부 오류'})  # 우리 잘못",
      "",
      "ThreadingHTTPServer(('127.0.0.1', 8000), Handler).serve_forever()    # 내 컴퓨터에서만 접속",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.6, size: 12, title: "step1 (간추림)" });
    d.explain(s, ["프레임워크가 하는 일(주소 나누기, 상태 코드, JSON 응답)을 손으로 쓴 것이다. FastAPI 는 이것을 선언 몇 줄로 줄여 준다", "예외를 종류별로 나눠 상태 코드를 정한다. 예상한 오류(BadInput)와 예상 못 한 오류(Exception)를 구분한다", "127.0.0.1 은 '내 컴퓨터 자신'이다. 0.0.0.0 으로 열면 같은 네트워크의 모든 기기가 접속할 수 있다"], { x: 0.6, y: 5.2, w: 12.1, h: 1.7, title: "코드 읽는 법", size: 12 });
  }

  {
    const s = d.slide("Step 1 결과: 요청을 보내 본다", { tag: "1교시 · 실행 결과" });
    d.code(s, [
      "GET  /health    (200, {'status': 'ok', 'model_version': '1.0.0'})",
      "POST /predict   200 {'prediction_index': 9, 'label': 'Ankle boot', 'confidence': 0.8584, 'model_version': '1.0.0'} | 정답: 9",
      "POST 이미지 아님 (400, {'error': '이미지를 읽을 수 없다: UnidentifiedImageError'})",
      "GET  /nothing   (404, {'error': '없는 주소'})",
      "",
      "서비스를 거쳐도 같은 답인가 (시험 1000장)",
      "직접 호출과 같은 예측 비율 1.0000   서비스 정확도 0.8610",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.8, size: 12, title: "python step1_http_numpy.py" });
    d.explain(s, ["이미지가 아닌 'hello' 를 보내도 서버는 죽지 않고 400 으로 답한다", "서비스 정확도(0.8610)는 같은 1000장을 배열로 직접 넣은 값과 같다. PNG 로 바꿔 HTTP 로 보내도 답이 변하지 않았다", "'직접 호출과 같은 예측 비율 1.0000' 검사가 서비스 검증의 첫 단계다. Lesson 20 의 '내보냄 → 불러옴 → 같은 입력 비교'와 같은 원리"], { x: 0.6, y: 4.45, w: 12.1, h: 2.4, title: "해석" });
    s.addNotes("정확도 0.8610 은 시험 앞 1000장 기준이다(전체 1만 장은 0.8524). 수치는 장비·시드에 따라 달라진다.");
  }

  {
    const s = d.slide("모델은 시작할 때 한 번만 읽는다", { tag: "1교시 · 실측" });
    d.box(s, "한 번만 읽기\n0.05 ms / 요청", { x: 0.6, y: 1.6, w: 2.2, h: 1.1, fill: C.greenL, size: 17, bold: true });
    d.box(s, "요청마다 읽기\n0.85 ms / 요청", { x: 0.6, y: 3.0, w: 7.8, h: 1.1, fill: C.redL, size: 17, bold: true });
    d.text(s, "× 16.4", { x: 8.7, y: 3.15, w: 2.5, h: 0.8, size: 34, bold: true, color: C.red });
    d.bullets(s, [
      "측정: NumPy MLP 로 같은 그림 200장을 처리 (Step 1 ④). 요청마다 읽으면 파일 읽기가 추론보다 훨씬 오래 걸린다",
      "이 모델은 0.4 MB 로 작다. 수백 MB 짜리 모델이면 요청 한 번에 수 초가 걸린다 (원본: 'Avoid loading the model per request')",
      "HTTP 왕복까지 포함한 한 요청은 약 0.7~0.8 ms. 다시 실행하면 값이 조금 달라진다 (예: 0.78 ms, 15.3배)",
      "그래서 서버 시작 시(모듈 맨 위 또는 시작 이벤트)에 읽는다. 함수 안에서 읽지 않는다",
    ], { x: 0.6, y: 4.4, w: 12.1, h: 2.5, size: 16, gap: 6 });
  }

  {
    const s = d.slide("Step 2: 전처리는 서비스의 입력 계약이다", { tag: "1교시 · 실습 inference.py decode_image" });
    d.code(s, [
      "def decode_image(raw):                              # 업로드 바이트 → (28,28) 실수 0~1",
      "    if len(raw) > MAX_BYTES: raise TooLarge(...)      # ① 크기 제한 (2 MB)",
      "    im = Image.open(io.BytesIO(raw))                 # ② 헤더만 읽어 크기를 안다",
      "    if im.width * im.height > MAX_PIXELS: raise TooLarge(...)   # 화소 수 제한: 작은 파일이 거대한 그림일 수 있다",
      "    im = im.convert('L').resize((28, 28))            # ③ 흑백 → 28x28  (원본 Grayscale + Resize)",
      "    return np.asarray(im, np.float32) / 255          # ④ ToTensor 와 같다: 0~255 → 0~1",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.4, size: 12, title: "decode_image (간추림. 이미지가 아니면 BadInput)" });
    d.explain(s, ["학습할 때의 입력은 '밝은 물체, 검은 배경, 28×28, 0~1'이었다. 서비스는 사용자의 파일을 이 모양으로 바꿔야 한다", "사용자의 입력은 믿지 않는다: 크기, 화소 수, 이미지 여부를 모두 확인한다 (신뢰 경계)", "원본은 Image.open 이 실패하면 모든 예외를 400 으로 돌려준다. 우리는 '이미지 문제'만 400 으로 나눈다"], { x: 0.6, y: 4.05, w: 12.1, h: 2.8, title: "코드 읽는 법" });
  }

  {
    const s = d.slide("Step 2 결과: 같은 그림, 다른 파일 모양", { tag: "1교시 · 실행 결과" });
    table(s, ["서비스에 보낸 것 (시험 1000장)", "정확도"], [
      ["배열을 바로 넣기 (기준)", { text: "0.8610", options: { align: "center" } }],
      ["28×28 흑백 PNG", { text: "0.8610", options: { align: "center" } }],
      ["28×28 RGB(컬러) PNG", { text: "0.8610", options: { align: "center" } }],
      ["112×112 로 키운 PNG", { text: "0.8590", options: { align: "center" } }],
      ["512×512 로 키운 PNG", { text: "0.8590", options: { align: "center" } }],
      [{ text: "흰 배경 (색 반전)", options: { bold: true, color: C.red } }, { text: "0.0940", options: { align: "center", bold: true, color: C.red } }],
    ], { x: 0.6, y: 1.5, w: 6.4, colW: [4.4, 2.0], fontSize: 15, rowH: 0.5 });
    d.explain(s, ["크기나 색 형식이 달라도 (키웠다 줄이면 0.002 정도만 변함) 정확도는 거의 같다", "흰 배경은 정확도 0.094, 거의 찍는 수준이다. 오류 없이 조용히 틀린다", "서버가 모서리 평균이 밝으면 반전하도록 고치면 합성 반전 그림은 0.8610 으로 돌아왔다. 실제 사진에서는 확인하지 못한 임시방편이다", "그래서 입력 안내(밝은 물체·검은 배경)를 문서에 쓰거나 모델을 다양한 배경으로 다시 학습한다"], { x: 7.3, y: 1.5, w: 5.4, h: 4.2, title: "해석", size: 13 });
    d.box(s, "전처리가 틀리면 오류가 나지 않는다. 정확도만 조용히 떨어진다 (Lesson 20 과 같은 결론)", { x: 0.6, y: 5.95, w: 12.1, h: 0.8, fill: C.orangeL, size: 17, bold: true });
  }

  {
    const s = d.slide("1교시 확인 질문", { tag: "1교시 · 정리" });
    d.bullets(s, [
      "① 요청이 서버에 들어와 응답이 나가기까지 거치는 세 단계는? 그중 서버가 켜질 때 한 번만 하는 것은?",
      "② 상태 코드 400, 413, 500 은 각각 누구의 잘못을 말하는가?",
      "③ 서비스에서 추론 코드를 웹 서버 코드와 분리하는 이유는?",
      "④ 흰 배경 그림을 보냈을 때 오류가 나지 않는데 정확도가 0.094 인 이유는?",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 4.0, size: 20, gap: 18 });
    d.text(s, "답: ①전처리·추론·후처리, 모델 읽기 ②보낸 사람·요청이 큼·서버 ③테스트·교체 ④모델은 입력의 의미를 모르고 숫자만 받는다", { x: 0.6, y: 5.9, w: 12.1, h: 0.8, size: 14, color: C.muted });
  }
};
