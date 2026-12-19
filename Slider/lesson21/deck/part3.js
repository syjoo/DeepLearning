// 3교시: 클라우드 · Docker · 성능 · 운영
const { C } = require("./lib");
const { table } = require("./helpers");

module.exports = function part3(d, pres) {
  d.section("3교시", "운영하기", "클라우드로 옮기기 · Docker · 배치 처리 · 시작할 때 모델 검증 · 운영 점검표", "3교시 시작. 질문: 내 PC 에서 도는 서비스를 다른 사람이 쓰게 하려면 무엇이 더 필요한가?");

  {
    const s = d.slide("내 PC 를 떠나는 세 가지 길 (원본 135~136쪽)", { tag: "3교시 · 개념" });
    table(s, ["길", "방법", "언제", "주의"], [
      [{ text: "플랫폼", options: { bold: true } }, "Render, Hugging Face Spaces 에 코드를 올린다", "빠르게 공개 데모를 만들 때", "무료 요금제는 잠들거나 느릴 수 있다. 모델 크기 제한을 확인"],
      [{ text: "Colab + ngrok", options: { bold: true } }, "Colab 에서 서버를 켜고 ngrok 으로 공개 주소를 받는다", "수업·시연", "주소가 임시이고 세션이 끝나면 사라진다. 누구나 접속하므로 민감한 모델은 금물"],
      [{ text: "가상 머신 + Docker", options: { bold: true } }, "GCP·AWS·Azure 의 VM 에서 컨테이너로 실행", "운영 서비스", "보안 설정, 비용, 모니터링을 직접 챙긴다"],
    ], { x: 0.6, y: 1.45, w: 12.1, colW: [2.3, 3.9, 2.4, 3.5], fontSize: 12, rowH: 0.75 });
    d.bullets(s, [
      "어느 길이든 서비스의 구조(전처리 → 추론 → JSON)는 같고, 바뀌는 것은 '입구 주소'다 (원본)",
      "Render, Hugging Face, ngrok, 클라우드 VM 은 계정이 필요해 실행하지 않았다. 일반적인 설명이다. Docker 는 로컬에서 실행했다 (다음 장)",
      "공개 주소가 생기는 순간 인증, 요청 제한, 업로드 제한이 필수가 된다 (운영 점검표)",
    ], { x: 0.6, y: 5.3, w: 12.1, h: 1.55, size: 15, gap: 6 });
  }

  {
    const s = d.slide("Docker 로 포장하기 (실제로 빌드하고 실행했다)", { tag: "3교시 · 개념" });
    d.code(s, [
      "FROM python:3.11-slim                          # 파이썬이 들어 있는 기본 이미지",
      "WORKDIR /app",
      "COPY requirements.txt .",
      "RUN pip install --no-cache-dir torch==2.5.1 --index-url https://download.pytorch.org/whl/cpu && pip install -r requirements.txt",
      "COPY api.py inference.py cnn_scripted.pt ./          # 코드와 모델 파일",
      "EXPOSE 8000",
      "CMD [\"uvicorn\", \"api:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]   # 컨테이너 안에서는 0.0.0.0",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.9, size: 12, title: "Dockerfile (code/Dockerfile)" });
    d.explain(s, ["컨테이너 = '내 PC 에서 돌던 환경(파이썬, 라이브러리, 파일)'을 통째로 포장한 것. 어디서 돌려도 같은 환경이다", "pip install 을 코드 복사보다 먼저 쓰면 코드만 바뀔 때 설치 단계를 다시 하지 않는다 (캐시)", "컨테이너 안은 별도 네트워크라 0.0.0.0 이 필요하다. 바깥에 어떤 포트를 열지는 실행 때 정한다 (-p 127.0.0.1:8000:8000)", "모델 파일을 이미지에 넣으면 버전과 함께 포장된다. 크면 별도 저장소에서 받는다 (Lesson 20 의 버전 관리)", "실행 결과: 이미지 1.42 GB(CPU torch 포함), 컨테이너에서 /health 200, 200장 정확도 0.915(Step 4 와 같음), 5 MB 본문 413. torch 를 고정하지 않았더니 최신 2.16 에서 torch.jit.load 가 없어 컨테이너가 죽었다"], { x: 0.6, y: 4.5, w: 12.1, h: 2.4, size: 12, title: "읽는 법" });
  }

  {
    const s = d.slide("성능: 한 장씩 vs 묶어서 처리 (Step 5 ①)", { tag: "3교시 · 실측" });
    table(s, ["묶음 크기", "장당 시간 (µs)", "초당 장수"], [
      [{ text: "1", options: { align: "center" } }, { text: "8.9", options: { align: "center" } }, { text: "112,303", options: { align: "center" } }],
      [{ text: "16", options: { align: "center" } }, { text: "4.7", options: { align: "center" } }, { text: "210,637", options: { align: "center" } }],
      [{ text: "128", options: { align: "center" } }, { text: "1.6", options: { align: "center" } }, { text: "608,365", options: { align: "center" } }],
      [{ text: "1024", options: { align: "center" } }, { text: "0.9", options: { align: "center" } }, { text: "1,164,298", options: { align: "center" } }],
    ], { x: 0.6, y: 1.5, w: 6.4, colW: [2.0, 2.4, 2.0], fontSize: 15, rowH: 0.6 });
    d.explain(s, ["NumPy MLP 의 추론 시간만 잰 값이다 (HTTP·디코딩 제외). 묶으면 행렬 곱 한 번에 여러 장을 처리해 장당 시간이 줄어든다", "그러나 사용자는 한 장을 보내고 바로 답을 기다린다. 묶음을 만들려고 기다리면 지연이 늘어난다", "해결: 한 요청에 여러 장을 받는 /predict_batch, 또는 짧은 시간(수 ms)에 모인 요청을 묶는 서버 (Ray Serve 등, 원본 136쪽에서 언급. 이 PC 에서는 실행하지 않았다)"], { x: 7.3, y: 1.5, w: 5.4, h: 4.3, title: "해석", size: 13 });
    d.box(s, "배치는 '처리량'을 올리고 '지연'을 늘릴 수 있다. 둘 중 무엇이 목표인지 먼저 정한다", { x: 0.6, y: 6.0, w: 12.1, h: 0.8, fill: C.orangeL, size: 17, bold: true });
  }

  {
    const s = d.slide("Step 5: 시작할 때 모델 검증 · 시간 기록 · 배치 엔드포인트", { tag: "3교시 · 실습 step5_ops_numpy.py" });
    d.code(s, [
      "def load_verified(folder):                      # ② Lesson 20 의 sha256 검증을 서비스 시작에 연결",
      "    man = json.load(open(folder + '/manifest.json'))",
      "    if sha256(folder + '/weights.npz') != man['files']['weights.npz']:",
      "        raise RuntimeError('모델 파일의 해시가 manifest 와 다르다: 서비스를 시작하지 않는다')",
      "    return Predictor(folder)",
      "",
      "@app.middleware('http')                          # ③ 모든 요청에 걸린 시간을 응답 머리말에",
      "async def timing(request, call_next):",
      "    t = time.perf_counter(); resp = await call_next(request)",
      "    resp.headers['X-Process-Time-ms'] = f'{(time.perf_counter() - t) * 1000:.2f}'; return resp",
      "",
      "@app.post('/predict_batch')                      # ④ 여러 장을 한 번에 (64장 제한)",
      "def predict_batch(files: list[UploadFile] = File(...)):",
      "    x = np.stack([decode_image(f.file.read()) for f in files]);  return {'predictions': M.predict_array(x).argmax(1).tolist(), ...}",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.6, size: 11, title: "step5 (간추림)" });
    d.code(s, [
      "정상 파일: 1.0.0 로 시작",
      "변조 파일: 모델 파일의 해시가 manifest 와 다르다: 서비스를 시작하지 않는다        # 가운데 1비트만 바꿨다",
      "200 [9, 2, 1, 1, 6, 1, 4, 6] 정답 [9, 2, 1, 1, 6, 1, 4, 6] | X-Process-Time-ms 8.27 | 한 장씩 보낸 결과와 같은가: True | 65장: 413",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.65, size: 11, title: "실행 결과" });
  }

  {
    const s = d.slide("운영 점검표: 켜기 전에 확인할 것", { tag: "3교시 · 정리" });
    table(s, ["영역", "점검", "이 수업에서 한 것"], [
      [{ text: "정확성", options: { bold: true } }, "서비스 출력 = 직접 호출 출력인가, 전처리가 학습 때와 같은가", "Step 1 ③, Step 2, Step 3 ⑤"],
      [{ text: "안정성", options: { bold: true } }, "모델 한 번 로드, eval(), no_grad(), 올바른 상태 코드, 내부 오류 숨김", "Step 1 ④, Step 3"],
      [{ text: "성능", options: { bold: true } }, "지연은 중앙값·95%, 동시 요청, async/def, 배치", "Step 4, Step 5 ①"],
      [{ text: "보안", options: { bold: true } }, "업로드 크기·화소 제한, 127.0.0.1 vs 0.0.0.0, 모델 파일 검증, (공개 시) 인증·요청 제한", "Step 2, Step 5 ②, 실습 문제 5"],
      [{ text: "운영", options: { bold: true } }, "/health(살아 있나), /ready(받을 수 있나), 모델 버전을 응답에, 로그와 시간 기록, 되돌리기", "Step 5 ③, 실습 문제 4"],
    ], { x: 0.6, y: 1.4, w: 12.1, colW: [1.5, 7.0, 3.6], fontSize: 12, rowH: 0.65 });
    d.text(s, "모델 버전 포인터(Lesson 20 의 production.json)를 바꾸면 서비스는 코드 수정 없이 이전 모델로 되돌아갈 수 있다. 서비스는 시작할 때 포인터를 읽고 해시를 검증한다.", { x: 0.6, y: 6.3, w: 12.1, h: 0.6, size: 13, bold: true, color: C.teal });
  }

  {
    const s = d.slide("3교시 확인 질문", { tag: "3교시 · 정리" });
    d.bullets(s, [
      "① 같은 서비스를 Render, ngrok, VM 에 올릴 때 서비스 코드에서 바뀌는 것과 바뀌지 않는 것은?",
      "② Dockerfile 에서 pip install 을 코드 복사보다 먼저 두는 이유는?",
      "③ 배치 처리는 처리량과 지연에 각각 어떤 영향을 주는가?",
      "④ 서비스를 켤 때 모델 파일의 해시를 확인하는 이유는?",
      "⑤ /health 와 /ready 는 무엇이 다른가?",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 4.3, size: 19, gap: 14 });
    d.text(s, "답: ①입구 주소·포트·보안 설정만 바뀐다 ②설치 단계를 캐시해 빌드가 빨라진다 ③처리량은 올라가고 모으는 동안 지연이 늘 수 있다 ④바뀐/변조된 모델을 모르고 서비스하지 않으려고 ⑤살아 있음 vs 요청을 받을 준비가 됨(모델 로드 후)", { x: 0.6, y: 6.0, w: 12.1, h: 0.9, size: 13, color: C.muted });
  }
};
