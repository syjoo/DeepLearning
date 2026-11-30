// 3교시: PyTorch AMP · 측정 · Keras · 주의점
const { C } = require("./lib");
const { img, F, table } = require("./helpers");

module.exports = function part3(d, pres) {
  d.section("3교시", "PyTorch · Keras 로 AMP 쓰기", "autocast 와 GradScaler · 텐서 코어와 TF32 · 실제 측정 · Keras 정책 · 언제 조심할까", "3교시 시작. 2교시에 손으로 만든 장치 세 개를 프레임워크는 몇 줄로 해 준다. 그리고 '정말 빨라지는가'를 잰다.");

  {
    const s = d.slide("교재 코드는 옛 방식: torch.cuda.amp → torch.amp", { tag: "3교시 · AMP" });
    d.code(s, [
      "from torch.cuda.amp import autocast, GradScaler      # 교재",
      "",
      "FutureWarning: `torch.cuda.amp.GradScaler(args...)` is deprecated.",
      "  Please use `torch.amp.GradScaler('cuda', args...)` instead.",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.9, size: 14, title: "PyTorch 2.5.1 에서 실행했을 때" });
    d.code(s, [
      "scaler = torch.amp.GradScaler(\"cuda\")",
      "for x, y in loader:",
      "    optimizer.zero_grad()",
      "    with torch.amp.autocast(\"cuda\", dtype=torch.float16):   # ① 순전파와 손실만",
      "        loss = loss_fn(model(x), y)",
      "    scaler.scale(loss).backward()     # ② S × 손실로 역전파",
      "    scaler.step(optimizer)            # ③ ÷S, inf 면 건너뜀",
      "    scaler.update()                   # ④ S 조정",
    ], { x: 0.6, y: 3.55, w: 8.4, h: 3.2, size: 13, title: "지금의 방식" });
    d.explain(s, ["autocast: 연산마다 FP16/FP32 를 골라 준다 (장치 ②)", "가중치는 FP32 그대로 (장치 ①)", "GradScaler = Step 2 의 LossScaler (장치 ③)", "backward 는 autocast 밖에서"], { x: 9.3, y: 3.55, w: 3.5, h: 3.2 });
  }

  {
    const s = d.slide("Step 5: BF16 이면 GradScaler 가 필요 없다", { tag: "3교시 · 실습 step5_amp_torch.py" });
    d.code(s, [
      "dtype = {\"fp32\": None, \"fp16\": torch.float16, \"bf16\": torch.bfloat16}[mode]",
      "scaler = torch.amp.GradScaler(\"cuda\", enabled=(mode == \"fp16\"))",
      "",
      "with torch.amp.autocast(\"cuda\", dtype=dtype, enabled=dtype is not None):",
      "    loss = loss_fn(model(x), y)",
      "scaler.scale(loss).backward()     # enabled=False 면 그냥 loss.backward()",
      "scaler.step(opt); scaler.update()",
      "total += loss.detach() * len(j)   # 매번 .item() 을 부르면 GPU 를 기다린다",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.4, size: 14, title: "step5_amp_torch.py (간추림)" });
    d.bullets(s, [
      { t: "enabled 인자 하나로 FP32 / FP16 / BF16 을 같은 코드로 비교", b: true },
      "BF16 은 범위가 FP32 와 같아 사라짐이 거의 없다 → 스케일링 불필요",
      "교재처럼 매 걸음 loss.item() 을 부르면 CPU 가 GPU 를 기다려 AMP 이득을 깎을 수 있다",
    ], { x: 0.6, y: 5.1, w: 12.1, h: 1.7, size: 16 });
  }

  {
    const s = d.slide("텐서 코어와 TF32: 'FP32' 도 이미 섞고 있다", { tag: "3교시 · 하드웨어" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 2.6, fill: C.tealL, title: "텐서 코어", tColor: C.teal, size: 16, body: "작은 행렬 곱을 한 번에 처리하는 GPU 의 전용 계산기.\nFP16·BF16 입력 + FP32 누적 (장치 ② 를 하드웨어로).\nVolta(V100) 부터, BF16 은 Ampere 부터." });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 2.6, fill: C.purpleL, title: "TF32 (Ampere 이후)", tColor: C.purple, size: 16, body: "FP32 를 받아 가수를 10비트로 줄여 텐서 코어에서 곱한다.\nPyTorch 기본값: 합성곱은 켜짐, 행렬 곱(matmul)은 꺼짐.\n그래서 '그냥 FP32' 도 합성곱은 이미 빠르다." });
    d.code(s, [
      "torch.backends.cudnn.allow_tf32          # True  (합성곱)",
      "torch.backends.cuda.matmul.allow_tf32    # False (행렬 곱)",
      "torch.set_float32_matmul_precision(\"high\")  # 행렬 곱도 TF32 허용",
    ], { x: 0.6, y: 4.45, w: 12.1, h: 1.5, size: 15, title: "PyTorch 2.5.1 에서 확인한 기본값" });
    d.text(s, "비교 실험을 할 때 '무엇과' 비교하는지 밝혀야 한다: 엄격한 FP32 인가, TF32 가 켜진 FP32 인가.", { x: 0.6, y: 6.2, w: 12.1, h: 0.5, size: 15, bold: true, color: C.teal });
  }

  {
    const s = d.slide("Step 5 · 6 결과: 이 GPU 에서 얼마나 빨라졌나", { tag: "3교시 · 측정 (RTX 4060 Ti)" });
    img(s, "gpu_bench", 0.6, 1.35, 12.1);
    d.bullets(s, [
      { t: "8192×8192 행렬 곱: FP32 12.4 → FP16 44.7 TFLOP/s (3.6배). 256×256 에서는 오히려 FP16 이 느렸다(0.8배)", b: true },
      "ResNet18·CIFAR-10(32×32): 엄격한 FP32 3.0초 → TF32 2.1초 → AMP 1.9초. 기본 FP32 대비 AMP 이득은 약 10%",
      "작은 그림·작은 모델은 행렬이 작아 텐서 코어가 놀고, 다른 작업(메모리 이동 등)이 시간을 차지한다",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, size: 15 });
    s.addNotes("2 에폭, 1회 실행. 정확도(53~61%)는 2 에폭 1회라 흔들림이 커서 형식 사이의 우열을 말할 수 없다. 측정값은 GPU, 드라이버, 버전에 따라 다르다.");
  }

  {
    const s = d.slide("메모리는 얼마나 줄었나: '절반'이 아니다", { tag: "3교시 · 측정 (RTX 4060 Ti)" });
    table(s, ["측정", "FP32", "AMP FP16", "절감"], [
      ["ResNet18, 묶음 256, 학습 중 최대 메모리", "472 MB", "433 MB", "8%"],
      ["MLP 2048×8층, 묶음 32,768 (모델·Adam 제외)", "3,328 MB", "2,744 MB", "18%"],
      ["MLP 2048×8층, 묶음 65,536 (모델·Adam 제외)", "6,656 MB", "5,432 MB", "18%"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [6.0, 2.0, 2.2, 1.9], fontSize: 15, rowH: 0.6 });
    d.card(s, { x: 0.6, y: 4.2, w: 5.9, h: 2.55, fill: C.orangeL, title: "줄지 않는 것", tColor: C.orange, size: 15, body: "가중치 원본·기울기·Adam 의 m, v 는 FP32 그대로.\n여기에 autocast 가 만드는 FP16 가중치 복사본이 더해진다 (실습 문제 2)." });
    d.card(s, { x: 6.8, y: 4.2, w: 5.9, h: 2.55, fill: C.greenL, title: "줄어드는 것", tColor: C.green, size: 15, body: "역전파를 위해 저장하는 활성값 일부.\n그래서 묶음이 크고 활성값이 많은 모델일수록 효과가 크다.\n(세부 내역은 이 자료에서 분해해 보지 않았다)" });
  }

  {
    const s = d.slide("Step 7: Keras 는 정책 한 줄", { tag: "3교시 · 실습 step7_keras_policy.py" });
    d.code(s, [
      "keras.mixed_precision.global_policy().name     # 'float32'  ← 기본값",
      "keras.mixed_precision.set_global_policy(\"mixed_float16\")   # 또는 mixed_bfloat16",
      "model = keras.Sequential([..., keras.layers.Dense(10),",
      "    keras.layers.Activation(\"linear\", dtype=\"float32\")])   # 출력은 FP32",
      "model.compile(optimizer=\"adam\", ...)          # LossScaleOptimizer 로 자동 포장",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.3, size: 14, title: "step7_keras_policy.py" });
    table(s, ["층", "계산 dtype", "가중치 dtype"], [
      ["Dense (은닉층)", "float16", "float32"],
      ["Activation (출력)", "float32", "float32"],
    ], { x: 0.6, y: 4.0, w: 7.0, colW: [3.0, 2.0, 2.0], fontSize: 15, rowH: 0.5 });
    d.explain(s, ["TensorFlow 백엔드와 PyTorch 백엔드 모두 같은 결과", "계산은 FP16, 가중치는 FP32 = 장치 ①", "옵티마이저 이름: LossScaleOptimizer = 장치 ③"], { x: 7.9, y: 4.0, w: 4.8, h: 2.8, title: "실행 결과" });
  }

  {
    const s = d.slide("AMP 는 정말 '기본값'일까?", { tag: "3교시 · 최신 정보" });
    table(s, ["도구", "교재", "확인한 기본값"], [
      ["PyTorch", "-", "FP32 (autocast 를 직접 켠다)"],
      ["PyTorch Lightning", "AMP 가 기본", { text: "precision=\"32-true\" (공식 문서)", options: { bold: true, color: C.red } }],
      ["TensorFlow / Keras", "AMP 가 기본", { text: "정책 'float32' (Step 7 실행)", options: { bold: true, color: C.red } }],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [3.0, 2.6, 6.5], fontSize: 15, rowH: 0.6 });
    d.bullets(s, [
      { t: "널리 쓰이는 것은 맞지만 '자동으로 켜져 있지는 않다' → 직접 켜야 한다", b: true },
      "Hugging Face 학습 스크립트 등도 보통 fp16/bf16 옵션으로 켠다 (이 자료에서 기본값은 확인하지 않음)",
      "최신 GPU(H100 이후)는 FP8 까지 지원한다. 교재 범위 밖이라 이름만 소개",
    ], { x: 0.6, y: 4.2, w: 12.1, h: 2.5, size: 16 });
  }

  {
    const s = d.slide("언제 쓰고, 언제 조심할까", { tag: "3교시 · 판단" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 2.6, fill: C.greenL, title: "이득이 큰 경우", tColor: C.green, size: 15, body: "텐서 코어가 있는 GPU (Volta 이후)\n큰 행렬 곱: 트랜스포머, 큰 이미지·긴 시퀀스\n메모리가 모자라 묶음을 키우고 싶을 때" });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 2.6, fill: C.redL, title: "이득이 작거나 조심할 경우", tColor: C.red, size: 15, body: "텐서 코어 없는 GPU (Kepler·Maxwell·Pascal), CPU\n작은 모델 (Step 5: 기본 FP32 대비 약 10%)\n아주 작은 차이가 중요한 문제 → FP32 와 비교 검증" });
    table(s, ["NaN·inf 가 나오면", "확인할 것"], [
      ["① FP16 인데 GradScaler 를 안 썼다", "GradScaler 추가, 또는 BF16 사용"],
      ["② 기울기 자르기(clipping)를 한다", "scaler.unscale_(opt) 뒤에 자른다 (스케일된 값을 자르면 틀림)"],
      ["③ 그래도 계속된다", "학습률 낮추기, 문제 구간만 FP32 로, FP32 로 돌려 비교"],
    ], { x: 0.6, y: 4.45, w: 12.1, colW: [4.6, 7.5], fontSize: 14, rowH: 0.55 });
  }

  {
    const s = d.slide("정리", { tag: "3교시 · 요약" });
    d.bullets(s, [
      { t: "FP16 은 범위가 좁고(넘침·사라짐) 눈금이 듬성하다(묻힘). BF16 은 범위를 지키고 눈금을 포기", b: true },
      "혼합 정밀도 = FP16 계산 + FP32 원본 가중치 + FP32 누적 + (FP16 이면) 손실 스케일링",
      "PyTorch: torch.amp.autocast(\"cuda\") + torch.amp.GradScaler(\"cuda\")",
      "Keras: set_global_policy(\"mixed_float16\"), 출력층은 float32",
      "이득은 GPU·모델 크기에 따라 다르다: 큰 행렬 3.6배, 작은 ResNet 약 10%",
      "켜기 전과 후를 같은 조건에서 재고, FP32 결과와 비교한다",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 5.0, size: 19, gap: 12 });
  }
};
