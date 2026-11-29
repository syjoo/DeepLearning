// 표지 · 로드맵 · 1교시: 두 프레임워크와 실행 방식
const path = require("path");
const { C, FONT, IMG } = require("./lib");
const { F, table } = require("./helpers");

module.exports = function part1(d, pres) {
  {
    const s = pres.addSlide(); d.n += 1; s.background = { color: C.paper };
    s.addText("Lesson 16", { x: 0.9, y: 1.3, w: 11, h: 0.7, fontFace: FONT, fontSize: 28, bold: true, color: C.teal, margin: 0 });
    s.addText("TensorFlow vs. PyTorch", { x: 0.9, y: 2.0, w: 11.5, h: 1.0, fontFace: FONT, fontSize: 48, bold: true, color: C.ink, margin: 0 });
    s.addText("같은 문제, 다른 말투: 어떤 도구를 언제 쓸까?", { x: 0.9, y: 3.1, w: 11.5, h: 0.6, fontFace: FONT, fontSize: 24, color: C.teal, bold: true, margin: 0 });
    s.addText("실행 방식 · Fashion-MNIST (NumPy → PyTorch → Keras) · 배포 · 선택 기준", { x: 0.9, y: 3.8, w: 11.5, h: 0.5, fontFace: FONT, fontSize: 18, color: C.muted, margin: 0 });
    ["NumPy", "PyTorch", "TensorFlow · Keras"].forEach((t, i) => d.box(s, t, { x: 0.9 + i * 3.0, y: 4.8, w: 2.8, h: 0.7, fill: [C.purpleL, C.orangeL, C.tealL][i], size: 17, bold: true }));
    s.addText("튜링랩 프로그래밍학원\nTuringLab. Programming Academy", { x: 0.9, y: 5.9, w: 6, h: 0.7, fontFace: FONT, fontSize: 14, color: C.ink, margin: 0 });
    s.addImage({ path: path.join(IMG, "logo.png"), x: 9.5, y: 6.0, w: 3.0, h: 3.0 * 118 / 756 });
    s.addNotes("오늘 3시간의 흐름: 1교시 두 프레임워크의 배경과 실행 방식, 2교시 같은 분류기를 NumPy·PyTorch·Keras 로 구현, 3교시 비교·배포·선택 기준과 실습 문제. 슬라이드의 실행 결과는 직접 돌려 얻은 값이다.");
  }

  {
    const s = d.slide("오늘의 로드맵: 3교시 (50분 수업 + 10분 휴식) × 3", { tag: "OVERVIEW" });
    table(s, ["교시", "주제", "직접 해보는 것"], [
      [{ text: "1교시", options: { bold: true } }, "프레임워크가 하는 일 · 역사와 생태계 · 즉시 실행 vs 그래프", "Step 1 (NumPy 로 그래프 만들기), Step 5 앞부분 (tf.function)"],
      [{ text: "2교시", options: { bold: true } }, "Fashion-MNIST 분류: 수식 → NumPy → PyTorch → Keras", "Step 2 · 3 · 4"],
      [{ text: "3교시", options: { bold: true } }, "같은 가중치 실험 · 훈련 루프 · 결과 비교 · 배포 · 선택", "Step 5 · 6 · 7 · 8, 실습 문제 5개"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [1.3, 5.9, 4.9], fontSize: 16, rowH: 0.75 });
    d.bullets(s, [
      { t: "목표 ① 두 프레임워크의 코드를 읽고 서로 옮길 수 있다", b: true },
      "목표 ② '대신 해 주는 일'이 무엇인지 NumPy 로 설명할 수 있다",
      "목표 ③ 상황에 맞는 도구를 이유를 들어 고를 수 있다",
    ], { x: 0.6, y: 5.45, w: 12.1, h: 1.4, size: 17, gap: 5 });
  }

  {
    const s = d.slide("준비물: 설치와 실행", { tag: "OVERVIEW" });
    d.code(s, [
      "# 공통",
      "pip install numpy matplotlib",
      "# PyTorch (GPU 용 설치 명령은 pytorch.org 의 선택기를 따른다)",
      "pip install torch torchvision keras onnx onnxscript onnxruntime",
      "# TensorFlow (PyTorch 와 섞이지 않게 가상환경을 따로 만드는 것을 권장)",
      "python -m venv tfenv",
      "tfenv\\Scripts\\activate",
      "pip install tensorflow tf2onnx onnx onnxruntime",
      "# 실행",
      "cd lesson16/code",
      "python data.py          # Fashion-MNIST 내려받기 (한 번)",
    ], { x: 0.6, y: 1.45, w: 8.3, h: 4.6, size: 13, title: "터미널 (Windows)" });
    d.explain(s, ["이 자료를 확인한 버전: PyTorch 2.15 (CPU), TensorFlow 2.21, Keras 3.15.1", "GPU 실행 결과는 PyTorch 2.5.1 + RTX 4060 Ti", "TensorFlow 2.11 부터 Windows 에서 바로는 GPU 를 쓰지 못한다 (WSL2 사용)", "Colab 에는 둘 다 설치돼 있다"], { x: 9.2, y: 1.45, w: 3.6, h: 4.6, title: "알아 둘 것" });
  }

  d.section("1교시", "두 프레임워크와 실행 방식", "프레임워크가 하는 일 · 역사와 생태계 · 즉시 실행과 그래프 · tf.function · torch.compile", "1교시 시작. 지금까지 PyTorch 코드를 많이 봤다. 오늘은 한 걸음 물러나 '프레임워크'라는 도구 자체를 비교한다.");

  {
    const s = d.slide("딥러닝 프레임워크가 대신 해 주는 일", { tag: "1교시 · 큰 그림" });
    const steps = [["① 데이터", "묶음 만들기\n섞기"], ["② 순전파", "행렬 곱\n활성화"], ["③ 손실", "정답과의\n차이"], ["④ 역전파", "기울기\n자동 계산"], ["⑤ 갱신", "옵티마이저\n(Adam)"]];
    steps.forEach((t, i) => {
      const x = 0.6 + i * 2.5;
      d.box(s, t[0], { x, y: 1.7, w: 2.0, h: 0.7, fill: C.teal, color: C.white, size: 18, bold: true });
      d.box(s, t[1], { x, y: 2.55, w: 2.0, h: 1.1, fill: C.tealL, size: 15 });
      if (i < 4) d.arrow(s, x + 2.05, 2.05, x + 2.45, 2.05);
    });
    d.card(s, { x: 0.6, y: 4.1, w: 5.9, h: 2.6, fill: C.orangeL, title: "비유: 요리 도구", tColor: C.orange, size: 16, body: "NumPy = 칼과 냄비. 전부 직접 한다.\nPyTorch = 좋은 주방. 불 조절과 순서는 내가 정한다.\nKeras = 자동 조리기. 재료를 넣고 버튼을 누른다.\n만드는 요리(수학)는 같다." });
    d.card(s, { x: 6.8, y: 4.1, w: 5.9, h: 2.6, fill: C.greenL, title: "핵심 두 가지", tColor: C.green, size: 16, body: "자동 미분: 역전파 코드를 쓰지 않아도 기울기를 구해 준다\n가속: 같은 코드가 GPU 같은 장치에서 빠르게 돈다" });
  }

  {
    const s = d.slide("텐서(Tensor): 두 프레임워크의 공통 재료", { tag: "1교시 · 큰 그림" });
    table(s, ["하는 일", "NumPy", "PyTorch", "TensorFlow"], [
      ["만들기", "np.array([1., 2.])", "torch.tensor([1., 2.])", "tf.constant([1., 2.])"],
      ["행렬 곱", "a @ b", "a @ b", "a @ b"],
      ["모양 바꾸기", "a.reshape(2, -1)", "a.reshape(2, -1)", "tf.reshape(a, (2, -1))"],
      ["축 방향 합", "a.sum(axis=1)", "a.sum(dim=1)", "tf.reduce_sum(a, axis=1)"],
      ["NumPy 로 변환", "-", "t.detach().cpu().numpy()", "t.numpy()"],
      ["GPU 로 보내기", "-", "t.to('cuda')", "자동 배치 (tf.device 로 지정)"],
      ["학습할 값", "-", "nn.Parameter", "tf.Variable"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [2.4, 2.8, 3.4, 3.5], fontSize: 15, rowH: 0.55 });
    d.text(s, "NumPy 를 알면 두 프레임워크의 텐서 연산은 대부분 이름만 다르다. 주의: PyTorch 는 dim, 나머지는 axis.", { x: 0.6, y: 6.25, w: 12.1, h: 0.5, size: 15, color: C.muted });
  }

  {
    const s = d.slide("역사와 생태계 (2026년 11월 기준)", { tag: "1교시 · 배경" });
    table(s, ["시기", "TensorFlow (Google)", "PyTorch (Meta, 옛 Facebook)"], [
      ["2015~2016", "2015년 공개. 대규모 서비스용으로 설계", "2016년 공개. 파이썬다운 동적 실행으로 연구자에게 인기"],
      ["2019~2020", "TF 2.0: 즉시 실행(eager)이 기본, Keras 가 공식 고수준 API", "TorchScript, TorchServe 로 배포 기능 보강"],
      ["2022~2023", "Keras 3: TensorFlow·JAX·PyTorch 위에서 모두 동작", "PyTorch 재단(리눅스 재단 산하)으로 이관, 2.0 에서 torch.compile"],
      ["2025~2026", "TF Lite → LiteRT (별도 프로젝트). 2.21 부터 TF 는 보안·버그 수정 중심", "TorchServe 보관(2025-08), TorchScript 폐기 예정(2.10) → torch.export"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [1.7, 5.2, 5.2], fontSize: 14, rowH: 0.85 });
    d.text(s, "교재의 '두 프레임워크는 서로 닮아 간다'는 설명은 유효하다. 다만 배포 도구 이름과 상태가 많이 바뀌었다(3교시).", { x: 0.6, y: 6.15, w: 12.1, h: 0.6, size: 15, color: C.muted });
    s.addNotes("TensorFlow 2.21 발표(2026-03-06): 앞으로 TensorFlow 는 보안·버그 수정, 의존성 갱신, 커뮤니티 기여에 집중하며, 새로운 생성형 AI 작업에는 Keras 3, JAX, PyTorch 를 살펴보라고 권장. 운영(production) 안정성은 계속 제공한다고 밝혔다.");
  }

  {
    const s = d.slide("실행 방식: 즉시 실행(동적) vs 그래프(정적)", { tag: "1교시 · 실행 모델" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 3.0, fill: C.orangeL, title: "즉시 실행 (eager / define-by-run)", tColor: C.orange, size: 16, body: "비유: 요리하며 맛보기\n한 줄 쓰면 바로 계산\nprint·디버거·if·for 를 그대로 사용\nPyTorch 는 처음부터, TensorFlow 는 2.0 부터 기본" });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 3.0, fill: C.tealL, title: "그래프 (define-and-run)", tColor: C.teal, size: 16, body: "비유: 조리법을 다 적은 뒤 공장에 맡기기\n먼저 계산 설계도를 만들고 나중에 값을 넣는다\n전체를 미리 보므로 최적화·배포에 유리\nTensorFlow 1.x 의 기본 (Session)" });
    ["x", "× 2", "+ 1", "출력"].forEach((t, i) => {
      d.box(s, t, { x: 2.0 + i * 2.5, y: 5.1, w: 1.5, h: 0.7, fill: i === 0 ? C.purpleL : C.gray, size: 18, bold: true });
      if (i < 3) d.arrow(s, 3.55 + i * 2.5, 5.45, 4.45 + i * 2.5, 5.45);
    });
    d.text(s, "계산 그래프: 칸(연산)과 화살표(데이터의 흐름). 역전파는 이 화살표를 거꾸로 따라간다.", { x: 0.6, y: 6.15, w: 12.1, h: 0.5, size: 15, color: C.muted, align: "center" });
  }

  {
    const s = d.slide("Step 1 (NumPy): 두 방식을 직접 만들기", { tag: "1교시 · 실습 step1_graph_numpy.py" });
    d.code(s, [
      "def eager(x):",
      "    h = x * 2",
      "    print(\"중간값 h =\", h)      # 바로 보인다",
      "    if h.sum() > 0:            # 보통의 if",
      "        return h + 1",
      "    return h - 1",
      "",
      "class Node:                    # 계산 한 칸",
      "    def __init__(self, op, *parents):",
      "        self.op, self.parents = op, parents   # 계산은 아직!",
      "",
      "def run(node, feed):           # 나중에 값을 넣어 실행",
      "    if node.op is None:",
      "        return feed[node.name]",
      "    args = [run(p, feed) for p in node.parents]",
      "    return node.op(*args)",
    ], { x: 0.6, y: 1.45, w: 8.3, h: 5.0, size: 12, title: "핵심 부분 (간추림)" });
    d.explain(s, ["eager: 파이썬이 한 줄씩 곧바로 계산", "Node: '할 일'과 '재료'만 기억한다", "run: 재료부터 거꾸로 찾아 계산", "그래프의 if 는 cond 라는 칸으로 만들어야 한다"], { x: 9.2, y: 1.45, w: 3.6, h: 5.0 });
  }

  {
    const s = d.slide("Step 1 결과: 같은 답, 다른 경험", { tag: "1교시 · 실습 결과" });
    d.code(s, [
      "[즉시 실행]",
      "   중간값 h = [ 2. -6.  8.]",
      "   결과 = [ 3. -5.  9.]",
      "[그래프] 1) 설계도 만들기 (아직 계산 안 함)",
      "   H 를 출력해도 숫자가 아니라 칸 이름: mul",
      "[그래프] 2) 값을 넣어 실행",
      "   결과 = [ 3. -5.  9.]",
      "[최적화] 곱셈 2번 → 1번, 결과 동일 True",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.8, size: 15, title: "python step1_graph_numpy.py (간추림)" });
    d.card(s, { x: 0.6, y: 4.5, w: 5.9, h: 2.2, fill: C.redL, title: "그래프의 불편함", tColor: C.red, size: 16, body: "중간값을 바로 볼 수 없다\n파이썬의 if/for 를 그대로 쓸 수 없다" });
    d.card(s, { x: 6.8, y: 4.5, w: 5.9, h: 2.2, fill: C.greenL, title: "그래프의 이득", tColor: C.green, size: 16, body: "x×2×3 을 x×6 으로 바꾸는 식의 최적화\n파이썬 없이 저장·실행 가능 (배포)" });
  }

  {
    const s = d.slide("TensorFlow 의 절충: @tf.function", { tag: "1교시 · tf.function" });
    d.code(s, [
      "@tf.function",
      "def f(x):",
      "    traced.append(1)               # 파이썬 부작용",
      "    print(\"녹화 중!\", x)           # 파이썬 print",
      "    if tf.reduce_sum(x) > 0:       # → tf.cond 로 변환",
      "        return x + 1",
      "    return x - 1",
      "",
      "f(tf.constant([1., 2.]))    # 녹화 + 실행",
      "f(tf.constant([3., 4.]))    # 실행만",
      "f(tf.constant([-5., 1.]))   # 실행만",
      "f(tf.constant([1., 2., 3.]))  # 모양이 달라 다시 녹화",
    ], { x: 0.6, y: 1.45, w: 8.0, h: 4.4, size: 13, title: "step5_keras_custom_loop.py" });
    d.explain(s, ["처음 호출 때 파이썬 코드를 한 번 훑어 그래프를 만든다 (tracing)", "다음부터는 그래프만 실행 → print 가 안 찍힌다", "AutoGraph 가 if/for 를 그래프용 연산으로 바꾼다", "새 모양·타입이 오면 다시 녹화한다"], { x: 8.9, y: 1.45, w: 3.9, h: 4.4 });
    d.text(s, "실행 결과: 같은 모양 3번 호출 → 녹화 1번, 새 모양 → 총 2번. 그래프 안에서 출력하려면 tf.print 를 쓴다.", { x: 0.6, y: 6.1, w: 12.1, h: 0.6, size: 16, bold: true, color: C.teal });
  }

  {
    const s = d.slide("PyTorch 의 절충: torch.compile", { tag: "1교시 · torch.compile" });
    d.code(s, [
      "model = Net()",
      "model = torch.compile(model)   # 한 줄 추가",
      "",
      "out = model(x)                 # 첫 호출: 컴파일 (느리다)",
      "out = model(x)                 # 이후: 최적화된 코드 실행",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.75, size: 16 });
    table(s, ["", "@tf.function", "torch.compile"], [
      ["적용 대상", "파이썬 함수", "nn.Module 또는 함수"],
      ["파이썬 분기", "AutoGraph 로 변환", "처리 못 하는 곳은 나눠서(graph break) 파이썬으로 실행"],
      ["다시 컴파일", "새 모양·타입", "가정(guard)이 깨질 때"],
      ["공통점", "개발은 즉시 실행, 속도는 그래프", "왼쪽과 같음"],
    ], { x: 0.6, y: 3.45, w: 12.1, colW: [2.3, 4.2, 5.6], fontSize: 15, rowH: 0.55 });
    d.text(s, "작은 모델에서는 이득이 작거나 없을 수 있다. 이 자료에서는 torch.compile 속도를 측정하지 않았다 (환경에 따라 컴파일러 설치 필요).", { x: 0.6, y: 6.4, w: 12.1, h: 0.45, size: 13, color: C.muted });
  }

  {
    const s = d.slide("1교시 확인 질문", { tag: "1교시 · 정리" });
    d.bullets(s, [
      "① 즉시 실행이 디버깅에 편한 이유는?",
      "② 그래프 방식이 배포에 유리한 이유 두 가지는?",
      "③ @tf.function 함수 안의 print 가 두 번째 호출부터 안 찍히는 이유는?",
      "④ 'TensorFlow 는 정적 그래프만 쓴다'는 말은 지금도 맞을까?",
    ], { x: 0.6, y: 1.7, w: 12.1, h: 3.8, size: 22, gap: 20 });
    d.text(s, "답은 해설집 1교시 끝에 있다.", { x: 0.6, y: 6.0, w: 12.1, h: 0.5, size: 15, color: C.muted });
  }
};
