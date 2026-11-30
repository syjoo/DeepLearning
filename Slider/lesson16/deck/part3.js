// 3교시: 같은 가중치 · 훈련 루프 · 결과 · 배포 · 선택
const { C } = require("./lib");
const { img, F, table } = require("./helpers");

module.exports = function part3(d, pres) {
  d.section("3교시", "비교하고, 내보내고, 고르기", "같은 가중치 실험 · TensorFlow 훈련 루프 · 결과 · 배포 · Keras 3 · 선택 기준", "3교시 시작. 정말 같은 계산인지 확인하고, 학습한 모델을 밖으로 내보낸다.");

  {
    const s = d.slide("Step 6: 가중치 모양 규칙이 다르다", { tag: "3교시 · 실습 step6_same_weights.py" });
    table(s, ["", "가중치 이름", "모양 (784→128)", "계산"], [
      ["NumPy (이 자료)", "W1", "(784, 128)", "x @ W + b"],
      ["Keras Dense", "kernel", "(784, 128)", "x @ kernel + bias"],
      ["PyTorch Linear", "weight", "(128, 784)  ← 뒤집힘", "x @ weight.T + bias"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [3.0, 2.2, 3.4, 3.5], fontSize: 16, rowH: 0.6 });
    d.code(s, [
      "l1.weight.copy_(torch.from_numpy(p[\"W1\"].T))     # PyTorch: 전치!",
      "k.set_weights([p[\"W1\"], p[\"b1\"], p[\"W2\"], p[\"b2\"]])  # Keras: 그대로",
    ], { x: 0.6, y: 4.2, w: 12.1, h: 1.2, size: 15, title: "가중치 옮기기" });
    d.text(s, "모델을 다른 프레임워크로 옮길 때 가장 흔한 실수. 정사각 행렬이면 모양 오류도 없이 조용히 틀린다.", { x: 0.6, y: 5.7, w: 12.1, h: 0.8, size: 17, bold: true, color: C.red });
  }

  {
    const s = d.slide("Step 6 결과: 수학은 똑같다", { tag: "3교시 · 실습 결과" });
    table(s, ["구현", "손실", "점수의 최대 차이", "W1 기울기의 최대 차이"], [
      ["NumPy", "2.353604", "(기준)", "(기준)"],
      ["PyTorch", "2.353604", "1.5×10⁻⁷", "7.5×10⁻⁹"],
      ["Keras / TensorFlow", "2.353604", "1.5×10⁻⁷", "7.5×10⁻⁹"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [3.4, 2.4, 3.0, 3.3], fontSize: 17, rowH: 0.65 });
    d.bullets(s, [
      { t: "차이 10⁻⁷ 은 32비트 실수의 반올림 수준이다", b: true },
      "손으로 쓴 역전파와 자동 미분의 기울기가 일치한다",
      "학습 전 손실이 ln 10 ≈ 2.30 근처인 것은 10개를 거의 찍는 상태이기 때문",
      "그러면 학습 결과가 서로 다른 이유는? → 초기값, 섞는 순서, 기본 설정",
    ], { x: 0.6, y: 4.45, w: 12.1, h: 2.3, size: 18 });
  }

  {
    const s = d.slide("숨은 기본값: '같은 코드'가 같지 않은 이유", { tag: "3교시 · 함정" });
    table(s, ["항목", "PyTorch 기본", "Keras 기본"], [
      ["Linear/Dense 가중치 초기화", "균등분포, 범위 ±1/√(입력 수)", "Glorot(Xavier) 균등분포"],
      ["편향 초기화", "작은 균등분포", "0"],
      ["Adam 의 ε", "1e-8", "1e-7"],
      ["손실 함수 인자 순서", "loss(예측, 정답)", "loss(정답, 예측)"],
      ["fit/루프의 섞기", "DataLoader(shuffle=True) 를 직접 지정", "fit 은 기본으로 섞는다"],
      ["이미지 배열 순서 (합성곱)", "(N, C, H, W)", "(N, H, W, C)"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [3.9, 4.2, 4.0], fontSize: 15, rowH: 0.6 });
    d.text(s, "두 구현을 정확히 맞추려면 초기값·옵티마이저 설정·데이터 순서까지 맞춰야 한다.", { x: 0.6, y: 6.1, w: 12.1, h: 0.6, size: 17, bold: true, color: C.teal });
  }

  {
    const s = d.slide("Step 5: TensorFlow 에서도 루프를 직접 쓴다", { tag: "3교시 · 실습 step5_keras_custom_loop.py" });
    d.code(s, [
      "def step(x, y):",
      "    with tf.GradientTape() as tape:            # 녹화",
      "        loss = loss_fn(y, model(x, training=True))",
      "    grads = tape.gradient(loss, model.trainable_variables)",
      "    opt.apply_gradients(zip(grads, model.trainable_variables))",
      "    return loss",
      "step = tf.function(step)                       # 그래프로",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.6, size: 15, title: "step5_keras_custom_loop.py" });
    table(s, ["PyTorch", "TensorFlow", "뜻"], [
      ["(기본으로 기록)", "with tf.GradientTape()", "계산 과정 기록"],
      ["loss.backward()", "tape.gradient(...)", "기울기 계산"],
      ["opt.step()", "opt.apply_gradients(...)", "갱신"],
      ["opt.zero_grad()", "필요 없음 (매번 새 값을 돌려줌)", "기울기 초기화"],
    ], { x: 0.6, y: 4.3, w: 12.1, colW: [3.5, 4.8, 3.8], fontSize: 15, rowH: 0.48 });
  }

  {
    const s = d.slide("Step 5 결과: 그래프로 바꾸면 빨라진다", { tag: "3교시 · 실습 결과" });
    d.code(s, [
      "eager        loss 0.4887   1.87s / 200 step",
      "tf.function  loss 0.4887   0.24s / 200 step",
      "그래프가 7.8배 빠름 (이 컴퓨터, CPU)",
    ], { x: 0.6, y: 1.5, w: 12.1, h: 1.6, size: 17, title: "실행 결과" });
    d.bullets(s, [
      { t: "손실은 같고 속도만 다르다", b: true },
      "작은 모델일수록 파이썬이 한 줄씩 지시하는 시간의 비중이 커서 차이가 크게 보인다. 큰 모델에서는 줄어드는 경우가 많다",
      "model.fit 은 내부에서 이미 그래프로 실행한다",
      "디버깅할 때는 tf.function 을 떼거나 tf.config.run_functions_eagerly(True)",
      "한 번 측정한 값이며 컴퓨터에 따라 달라진다",
    ], { x: 0.6, y: 3.4, w: 12.1, h: 3.3, size: 18 });
  }

  {
    const s = d.slide("결과 비교: 우열을 말할 수 있을까?", { tag: "3교시 · 결과" });
    img(s, "results", 0.6, 1.4, 12.1);
    d.bullets(s, [
      { t: "네 실행의 정확도 차이는 최대 0.78%p, NumPy 에서 시드만 바꾼 차이도 0.75%p", b: true },
      "한 번씩 실행한 결과로 '어느 프레임워크가 더 정확하다'고 말할 수 없다",
    ], { x: 0.6, y: 5.55, w: 12.1, h: 1.2, size: 17 });
    s.addNotes("Keras 의 손실 곡선이 조금 낮은 것은 초기화(Glorot) 등 기본값 차이의 영향일 수 있으나, 이 자료에서 원인을 분리해 실험하지는 않았다.");
  }

  {
    const s = d.slide("속도 숫자를 읽는 법", { tag: "3교시 · 결과" });
    table(s, ["실행 (5 에폭, 묶음 64)", "시간", "왜 이렇게 나왔을까"], [
      ["NumPy, CPU", "9.8초", "행렬 곱 자체는 최적화된 라이브러리가 처리"],
      ["PyTorch 2.15, CPU", "8.9초", "DataLoader 가 표본을 하나씩 모으는 비용 포함"],
      ["PyTorch 2.5.1, GPU", "8.0초", "모델이 작아 GPU 가 놀고, 데이터 이동이 병목"],
      ["Keras / TF 2.21, CPU", "5.8초", "fit 이 훈련 단계를 그래프로 실행"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [3.8, 1.6, 6.7], fontSize: 16, rowH: 0.65 });
    d.bullets(s, [
      { t: "이 표는 '프레임워크 속도 순위'가 아니다: 데이터 로딩 방식, 버전, 장치가 다르다", b: true },
      "오른쪽 설명은 가능한 이유이며 항목별로 측정해 확인한 것은 아니다",
      "내 모델, 내 장비에서 재 보는 것만이 답",
    ], { x: 0.6, y: 5.05, w: 12.1, h: 1.7, size: 17 });
  }

  {
    const s = d.slide("배포: 학습한 모델을 밖으로", { tag: "3교시 · 생태계" });
    table(s, ["목적지", "TensorFlow / Keras", "PyTorch"], [
      ["파이썬 없이 실행할 파일", "SavedModel (model.export)", "torch.export (.pt2)"],
      ["서버 API", "TensorFlow Serving (REST, gRPC)", "ONNX Runtime, Triton 등 범용 서버. TorchServe 는 보관됨"],
      ["휴대폰·소형 기기", "LiteRT (옛 TensorFlow Lite)", "ExecuTorch, 또는 litert-torch 변환"],
      ["웹 브라우저", "TensorFlow.js", "ONNX Runtime Web"],
      ["서로 다른 도구 사이", "ONNX 로 내보내기", "ONNX 로 내보내기"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [3.0, 4.2, 4.9], fontSize: 15, rowH: 0.68 });
    d.text(s, "혼합 정밀도 학습, GPU/TPU 가속, Hugging Face·Weights & Biases·MLflow 연동은 두 쪽 모두 가능하다.", { x: 0.6, y: 6.0, w: 12.1, h: 0.6, size: 16, color: C.muted });
  }

  {
    const s = d.slide("교재와 달라진 것: 배포 도구", { tag: "3교시 · 최신 정보" });
    d.card(s, { x: 0.6, y: 1.55, w: 3.9, h: 4.4, fill: C.redL, title: "TorchScript", tColor: C.red, size: 16, body: "PyTorch 2.10 부터 폐기 예정(deprecated).\n대신 torch.export.\n2.15 에서 torch.jit.script 를 부르면 FutureWarning 이 나온다." });
    d.card(s, { x: 4.7, y: 1.55, w: 3.9, h: 4.4, fill: C.orangeL, title: "TorchServe", tColor: C.orange, size: 16, body: "'더 이상 적극적으로 유지하지 않음' 공지.\n저장소는 2025-08-07 에 보관(읽기 전용).\n새 기능·보안 패치 계획이 없다." });
    d.card(s, { x: 8.8, y: 1.55, w: 3.9, h: 4.4, fill: C.tealL, title: "TensorFlow Lite", tColor: C.teal, size: 16, body: "LiteRT 로 이름이 바뀌고 별도 프로젝트에서 개발.\n.tflite 형식은 그대로.\ntf.lite.Interpreter 는 폐기 예정 경고 → ai_edge_litert 패키지" });
    d.text(s, "새 프로젝트라면 교재의 이름을 그대로 따라가지 말고 공식 문서의 현재 상태를 먼저 확인한다.", { x: 0.6, y: 6.2, w: 12.1, h: 0.55, size: 16, bold: true, color: C.teal });
  }

  {
    const s = d.slide("ONNX: 모델의 공용 파일 형식", { tag: "3교시 · ONNX" });
    ["PyTorch", "Keras"].forEach((t, i) => {
      d.box(s, t, { x: 0.6, y: 1.65 + i * 1.1, w: 2.8, h: 0.8, fill: [C.orangeL, C.tealL][i], size: 20, bold: true });
      d.arrow(s, 3.5, 2.05 + i * 1.1, 4.8, 2.6);
    });
    d.box(s, "model.onnx", { x: 4.9, y: 2.2, w: 3.0, h: 0.8, fill: C.purpleL, size: 20, bold: true });
    d.arrow(s, 8.0, 2.6, 9.3, 2.6);
    d.box(s, "ONNX Runtime\n서버 · 모바일 · 웹", { x: 9.4, y: 2.0, w: 3.3, h: 1.2, fill: C.greenL, size: 17, bold: true });
    d.bullets(s, [
      { t: "가장 믿을 만한 쓰임: 학습한 모델을 ONNX 로 내보내 ONNX Runtime 에서 실행", b: true },
      "교재의 'ONNX 로 두 프레임워크 사이를 옮긴다'는 말은 주의: ONNX → TensorFlow 변환기 onnx-tf 는 보관됐다 (마지막 1.10.0, 2022)",
      "프레임워크를 바꿔 계속 학습해야 한다면 구조를 다시 만들고 가중치를 옮긴 뒤 출력 비교 (Step 6)",
      "변환 뒤에는 반드시 같은 입력으로 출력이 같은지 검사한다. 모든 연산이 변환되는 것은 아니다",
    ], { x: 0.6, y: 3.7, w: 12.1, h: 3.1, size: 17 });
  }

  {
    const s = d.slide("Step 7: 내보내고, 반드시 대조하기", { tag: "3교시 · 실습 step7_export.py" });
    d.code(s, [
      "batch = torch.export.Dim(\"batch\")          # 묶음 크기는 가변",
      "ep = torch.export.export(m, (torch.zeros(2, 28, 28),),",
      "                         dynamic_shapes={\"x\": {0: batch}})",
      "torch.export.save(ep, \"_model.pt2\")",
      "torch.onnx.export(m, (torch.zeros(2, 28, 28),), \"_torch.onnx\",",
      "                  dynamo=True, dynamic_shapes={\"x\": {0: batch}})",
      "",
      "k.export(\"_keras.onnx\", format=\"onnx\")     # Keras → ONNX",
      "k.export(\"_saved_model\")                   # TF Serving 형식",
    ], { x: 0.6, y: 1.45, w: 8.4, h: 3.6, size: 13, title: "step7_export.py (간추림)" });
    table(s, ["경로", "최대 차이"], [
      ["torch.export", "0.0"],
      ["PyTorch → ONNX", "8.9×10⁻⁸"],
      ["Keras → ONNX", "4.2×10⁻⁷"],
      ["SavedModel", "0.0"],
    ], { x: 9.3, y: 1.45, w: 3.4, colW: [1.9, 1.5], fontSize: 13, rowH: 0.55 });
    d.bullets(s, [
      { t: "m.eval() 상태에서 내보낸다", b: true },
      "예시 입력의 묶음 크기를 2로 둔 것은 1이면 상수로 고정될 수 있기 때문",
      "PyTorch 부분은 torch 환경, Keras 부분은 TensorFlow 환경에서 각각 실행했다 (없는 쪽은 건너뜀)",
    ], { x: 0.6, y: 5.25, w: 12.1, h: 1.55, size: 16 });
  }

  {
    const s = d.slide("Step 8: Keras 3 는 엔진을 바꿔 끼운다", { tag: "3교시 · 실습 step8_keras_backend.py" });
    d.code(s, [
      "import os",
      "os.environ[\"KERAS_BACKEND\"] = \"torch\"   # import keras 전에!",
      "import keras, torch",
      "",
      "model = keras.Sequential([...])          # Step 4 와 같은 코드",
      "model.fit(x_train, y_train, batch_size=64, epochs=1)",
      "isinstance(model, torch.nn.Module)       # True",
    ], { x: 0.6, y: 1.45, w: 8.4, h: 2.9, size: 14, title: "step8_keras_backend.py" });
    d.code(s, ["backend: torch", "keras 3.15.1", "nn.Module: True", "1 에폭 83.49%"], { x: 9.3, y: 1.45, w: 3.4, h: 2.9, size: 15, title: "실행 결과" });
    d.bullets(s, [
      { t: "'TensorFlow vs PyTorch' 가 'Keras 냐 아니냐'와는 다른 질문이 되었다", b: true },
      "선택할 수 있는 엔진: tensorflow, jax, torch",
      "keras.* 연산만 쓰면 옮겨 다니기 쉽고, tf.* 연산을 섞으면 TensorFlow 에 묶인다",
    ], { x: 0.6, y: 4.65, w: 12.1, h: 2.1, size: 18 });
  }

  {
    const s = d.slide("언제 무엇을 고를까?", { tag: "3교시 · 선택" });
    table(s, ["상황", "추천", "이유"], [
      ["새로운 구조를 실험, 연구, 공부", "PyTorch", "흐름이 보이고 디버깅이 쉽다"],
      ["공개된 최신 모델을 가져다 쓰기", "PyTorch", "새 연구 코드와 가중치가 주로 PyTorch 로 공개된다"],
      ["표준 구조를 빨리 만들어 보기", "Keras", "compile·fit 으로 짧게"],
      ["이미 TensorFlow 로 운영 중", "TensorFlow 유지", "Serving·LiteRT 파이프라인. 옮기는 비용이 크다"],
      ["새 모바일·웹 배포", "목적지 런타임부터", "LiteRT / ExecuTorch / ONNX Runtime 지원 연산 확인"],
      ["팀에 익숙한 도구가 있음", "그 도구", "대부분의 과제는 둘 다 할 수 있다"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [4.2, 2.4, 5.5], fontSize: 15, rowH: 0.65 });
    d.text(s, "표는 일반적인 경향을 정리한 것이며 절대 규칙이 아니다.", { x: 0.6, y: 6.3, w: 12.1, h: 0.4, size: 14, color: C.muted });
  }

  {
    const s = d.slide("정리", { tag: "3교시 · 요약" });
    d.bullets(s, [
      { t: "두 프레임워크 모두 텐서 + 자동 미분 + 가속. 수학은 같다 (같은 가중치 → 같은 답)", b: true },
      "PyTorch: 훈련 루프를 직접 쓴다. 투명하고 유연하다",
      "Keras: compile·fit 이 대신 한다. 필요하면 GradientTape 로 직접 쓸 수 있다",
      "즉시 실행으로 개발하고, 필요할 때 그래프로 (tf.function / torch.compile)",
      "배포 도구는 빠르게 바뀐다: torch.export, LiteRT, ONNX Runtime",
      "옮기거나 내보낸 뒤에는 출력 대조 검사",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 5.0, size: 20, gap: 14 });
  }
};
