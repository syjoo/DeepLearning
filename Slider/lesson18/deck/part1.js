// 표지 · 로드맵 · 1교시: 실수는 비트로 저장된다
const path = require("path");
const { C, FONT, IMG } = require("./lib");
const { img, F, table } = require("./helpers");

module.exports = function part1(d, pres) {
  {
    const s = pres.addSlide(); d.n += 1; s.background = { color: C.paper };
    s.addText("Lesson 18", { x: 0.9, y: 1.3, w: 11, h: 0.7, fontFace: FONT, fontSize: 28, bold: true, color: C.teal, margin: 0 });
    s.addText("Mixed Precision Training", { x: 0.9, y: 2.0, w: 11.5, h: 1.0, fontFace: FONT, fontSize: 46, bold: true, color: C.ink, margin: 0 });
    s.addText("빠르게 계산할 곳은 빠르게, 조심할 곳은 조심스럽게", { x: 0.9, y: 3.1, w: 11.5, h: 0.6, fontFace: FONT, fontSize: 24, color: C.teal, bold: true, margin: 0 });
    s.addText("FP32 · FP16 · BF16 · 원본 가중치 · 손실 스케일링 · PyTorch AMP · Keras 정책", { x: 0.9, y: 3.8, w: 11.5, h: 0.5, fontFace: FONT, fontSize: 18, color: C.muted, margin: 0 });
    ["32비트", "16비트", "섞어 쓰기"].forEach((t, i) => d.box(s, t, { x: 0.9 + i * 3.0, y: 4.8, w: 2.8, h: 0.7, fill: [C.tealL, C.orangeL, C.greenL][i], size: 18, bold: true }));
    s.addText("튜링랩 프로그래밍학원\nTuringLab. Programming Academy", { x: 0.9, y: 5.9, w: 6, h: 0.7, fontFace: FONT, fontSize: 14, color: C.ink, margin: 0 });
    s.addImage({ path: path.join(IMG, "logo.png"), x: 9.5, y: 6.0, w: 3.0, h: 3.0 * 118 / 756 });
    s.addNotes("오늘 3시간: 1교시 실수가 비트로 저장되는 방식과 16비트의 함정, 2교시 혼합 정밀도의 세 가지 장치를 NumPy 로 직접 구현, 3교시 PyTorch AMP·Keras 정책과 실제 GPU 측정. GPU 측정값은 강의자 PC(RTX 4060 Ti)의 값이다.");
  }

  {
    const s = d.slide("오늘의 로드맵: 3교시 (50분 수업 + 10분 휴식) × 3", { tag: "OVERVIEW" });
    table(s, ["교시", "주제", "직접 해보는 것"], [
      [{ text: "1교시", options: { bold: true } }, "실수는 비트로 저장된다 · FP32/FP16/BF16 · 넘침·사라짐·묻힘", "Step 1 (비트 뜯어보기)"],
      [{ text: "2교시", options: { bold: true } }, "혼합 정밀도의 세 장치: FP32 원본 가중치 · FP32 누적 · 손실 스케일링", "Step 2 · 3 · 4 (NumPy 로 처음부터)"],
      [{ text: "3교시", options: { bold: true } }, "PyTorch AMP · 텐서 코어와 TF32 · 측정 · Keras 정책 · 언제 조심할까", "Step 5 · 6 · 7, 실습 문제"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [1.3, 6.8, 4.0], fontSize: 16, rowH: 0.75 });
    d.bullets(s, [
      { t: "목표 ① FP16 에서 숫자가 망가지는 세 가지 방식을 예로 설명할 수 있다", b: true },
      "목표 ② 혼합 정밀도가 그 문제를 어떻게 피하는지 코드로 보일 수 있다",
      "목표 ③ AMP 를 켜고, 실제로 이득이 있는지 재서 판단할 수 있다",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, size: 17, gap: 5 });
  }

  {
    const s = d.slide("준비물", { tag: "OVERVIEW" });
    d.code(s, [
      "pip install numpy matplotlib torch torchvision",
      "cd lesson18/code",
      "python step1_float_formats.py     # Step 1~4: NumPy 만, GPU 필요 없음",
      "python step5_amp_torch.py         # Step 5~6: CUDA GPU 필요 (Colab GPU 런타임 가능)",
      "python step7_keras_policy.py      # Step 7: keras (+ tensorflow 또는 torch)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.3, size: 14, title: "터미널" });
    d.explain(s, ["Step 1~4 는 숫자의 '원리'를 NumPy 로 흉내 낸다. 속도는 빨라지지 않는다", "속도·메모리 이득은 텐서 코어가 있는 GPU 에서만 (Step 5, 6)", "Colab 무료 T4 는 FP16 텐서 코어는 있지만 BF16 텐서 코어는 없다", "확인 환경: NumPy 2.4, PyTorch 2.5.1 + RTX 4060 Ti, Keras 3.15.1"], { x: 0.6, y: 4.0, w: 12.1, h: 2.8, title: "알아 둘 것" });
  }

  d.section("1교시", "실수는 비트로 저장된다", "FP32 와 FP16 의 구조 · 값 읽는 법 · 범위와 정밀도 · 넘침·사라짐·묻힘 · BF16", "1교시 시작. 지금까지 모든 숫자는 FP32 였다. 숫자 하나를 담는 '상자'의 크기를 반으로 줄이면 무슨 일이 생기는지부터 본다.");

  {
    const s = d.slide("숫자 하나를 담는 상자", { tag: "1교시 · 큰 그림" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 2.5, fill: C.tealL, title: "비유: 자와 눈금", tColor: C.teal, size: 16, body: "상자(비트)가 크면 긴 자에 촘촘한 눈금.\n상자가 작으면 짧은 자에 듬성한 눈금.\n눈금 사이의 값은 가까운 눈금으로 반올림된다." });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 2.5, fill: C.orangeL, title: "왜 줄이고 싶을까?", tColor: C.orange, size: 16, body: "16비트는 32비트의 절반 크기 → 메모리·전송량 절반.\nGPU 의 텐서 코어는 16비트 곱셈을 훨씬 빠르게 한다 (3교시에 측정)." });
    table(s, ["형식", "비트", "부호", "지수 (자의 길이)", "가수 (눈금의 촘촘함)"], [
      ["FP32 (단정밀도)", "32", "1", "8", "23"],
      ["FP16 (반정밀도)", "16", "1", "5", "10"],
      ["BF16 (brain float)", "16", "1", "8", "7"],
    ], { x: 0.6, y: 4.35, w: 12.1, colW: [3.1, 1.4, 1.4, 3.0, 3.2], fontSize: 16, rowH: 0.55 });
    s.addNotes("교재는 FP32 와 FP16 만 다룬다. BF16 은 2020년 이후 GPU(Ampere 이상)와 TPU 에서 널리 쓰이는 형식이라 추가했다.");
  }

  {
    const s = d.slide("비트에서 값으로: 세 부분을 읽는 법", { tag: "1교시 · IEEE-754" });
    const parts = [["부호 1", 1.2, C.redL], ["지수 5", 2.6, C.orangeL], ["가수 10", 5.2, C.tealL]];
    let x = 0.6; parts.forEach(([t, w, c]) => { d.box(s, t, { x, y: 1.6, w, h: 0.7, fill: c, size: 17, bold: true }); x += w + 0.1; });
    d.text(s, "FP16", { x: 9.9, y: 1.7, w: 2.5, h: 0.5, size: 18, bold: true, color: C.muted });
    F(d, s, "값 = (−1)^부호 × (1 + 가수 ÷ 2^10) × 2^(지수 − 15)", { x: 0.6, y: 2.6, w: 12.1, h: 0.85, size: 24, fill: C.gray });
    table(s, ["부분", "뜻", "예: 6.0 = 0 | 10001 | 1000000000"], [
      ["부호", "0 이면 +, 1 이면 −", "0 → +"],
      ["지수", "2 의 몇 제곱인가 (치우침 15 를 뺀다)", "10001 = 17 → 2^(17−15) = 4"],
      ["가수", "1 뒤의 소수 부분 (앞의 1 은 저장하지 않는다)", "1000000000 = 512 → 1 + 512/1024 = 1.5"],
    ], { x: 0.6, y: 3.75, w: 12.1, colW: [1.6, 5.4, 5.1], fontSize: 15, rowH: 0.6 });
    d.text(s, "→ + × 1.5 × 4 = 6.0.  FP32 는 치우침 127, 가수 23비트로 같은 규칙 (실습 문제 1).", { x: 0.6, y: 6.25, w: 12.1, h: 0.5, size: 16, bold: true, color: C.teal });
  }

  {
    const s = d.slide("Step 1: 0.1 을 세 형식으로 저장하면", { tag: "1교시 · 실습 step1_float_formats.py" });
    d.code(s, [
      "def bits(x, dtype):",
      "    v = np.array([x], dtype)",
      "    u = int(v.view(np.uint16 if dtype == np.float16 else np.uint32)[0])  # 같은 비트를 정수로",
      "    s = format(u, f\"0{1 + e + m}b\")             # 2진수 문자열",
      "    return s[0], s[1:1 + e], s[1 + e:]           # 부호, 지수, 가수",
      "",
      "def to_bf16(x):        # NumPy 에 bf16 이 없어 FP32 의 위 16비트만 남긴다",
      "    u = x.astype(np.float32).view(np.uint32)",
      "    u = (u + 0x7FFF + ((u >> 16) & 1)) & 0xFFFF0000   # 반올림 후 아래 16비트 지우기",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.3, size: 13, title: "step1_float_formats.py (간추림)" });
    d.code(s, [
      "FP32: 0 | 01111011 | 10011001100110011001101  →  0.1000000015",
      "FP16: 0 | 01011 | 1001100110                  →  0.0999755859",
      "BF16: 0 | 01111011 | 1001101                   →  0.1000976562",
    ], { x: 0.6, y: 5.0, w: 12.1, h: 1.5, size: 15, title: "실행 결과" });
    s.addNotes("0.1 은 2진수로 끝없이 이어지는 소수(0.000110011…)라서 어떤 형식으로도 정확히 저장되지 않는다. 형식마다 반올림된 값이 다르다. BF16 은 FP32 와 지수가 같아서 앞부분 비트가 똑같다.");
  }

  {
    const s = d.slide("범위와 정밀도: 자의 길이와 눈금", { tag: "1교시 · 범위" });
    table(s, ["형식", "가장 큰 수", "가장 작은 정상수", "eps (1 바로 다음 칸까지)", "십진 유효숫자"], [
      ["FP32", "3.4 × 10³⁸", "1.2 × 10⁻³⁸", "1.2 × 10⁻⁷", "약 7자리"],
      ["FP16", { text: "65,504", options: { bold: true, color: C.red } }, { text: "6.1 × 10⁻⁵", options: { bold: true, color: C.red } }, "9.8 × 10⁻⁴", "약 3자리"],
      ["BF16", "3.4 × 10³⁸", "1.2 × 10⁻³⁸", { text: "7.8 × 10⁻³", options: { bold: true, color: C.red } }, "약 2자리"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [1.6, 2.4, 2.8, 3.3, 2.0], fontSize: 15, rowH: 0.55 });
    img(s, "ranges", 0.6, 3.85, 12.1);
    s.addNotes("eps 는 1 과 그다음으로 표현할 수 있는 수의 차이. FP16 은 1 다음이 1.000977 이다. 비정상수(옅은 막대)는 정상수보다 작은 수를 유효숫자를 깎아 가며 표현하는 영역이다.");
  }

  {
    const s = d.slide("FP16 에서 숫자가 망가지는 방식", { tag: "1교시 · 실습 결과" });
    const cards = [
      ["넘침 (overflow)", "70000 → inf", "65,504 보다 크면 무한대. 손실·활성값이 크면 생긴다", C.redL, C.red],
      ["사라짐 (underflow)", "1e-8 → 0", "약 6×10⁻⁸ 보다 작으면 0. 작은 기울기가 사라진다", C.orangeL, C.orange],
      ["묻힘 (swamping)", "2048 + 1 → 2048", "큰 수에 작은 수를 더하면 눈금이 듬성해서 사라진다", C.purpleL, C.purple],
      ["반올림", "1 + 0.0004 → 1", "1 근처의 눈금 간격이 약 0.001 이다", C.tealL, C.teal],
    ];
    cards.forEach(([t, ex, body, f, tc], i) => {
      const x = 0.6 + (i % 2) * 6.2, y = 1.55 + Math.floor(i / 2) * 2.4;
      d.card(s, { x, y, w: 5.9, h: 2.25, fill: f, title: t, tColor: tc, size: 15, body: `${ex}\n${body}` });
    });
    d.text(s, "모두 step1_float_formats.py 의 실행 결과. 딥러닝에서는 '사라짐'(작은 기울기)과 '묻힘'(작은 갱신)이 특히 문제다.", { x: 0.6, y: 6.35, w: 12.1, h: 0.4, size: 13, color: C.muted });
  }

  {
    const s = d.slide("BF16: 눈금을 포기하고 자를 지켰다", { tag: "1교시 · BF16" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 2.6, fill: C.purpleL, title: "BF16 = FP32 의 앞 16비트", tColor: C.purple, size: 16, body: "지수 8비트(FP32 와 같음) → 범위가 FP32 와 같다.\n가수는 7비트뿐 → 눈금이 FP16 보다 8배 듬성하다.\n예: 70000 → 70144 (넘치지 않음), 1.003 → 1.0" });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 2.6, fill: C.greenL, title: "딥러닝에서 좋은 이유", tColor: C.green, size: 16, body: "신경망은 값의 '크기(범위)'에는 민감하지만 작은 반올림에는 꽤 너그럽다.\n넘침·사라짐이 FP32 와 같아서 손실 스케일링이 필요 없다." });
    table(s, ["GPU 세대 (NVIDIA)", "예", "FP16 텐서 코어", "BF16 텐서 코어"], [
      ["Kepler · Maxwell · Pascal", "K80, GTX 10 시리즈", "없음", "없음"],
      ["Volta · Turing", "V100, T4, RTX 20", "있음", "없음"],
      ["Ampere 이후", "A100, RTX 30/40, L4, H100", "있음", "있음"],
    ], { x: 0.6, y: 4.45, w: 12.1, colW: [3.4, 3.9, 2.4, 2.4], fontSize: 15, rowH: 0.55 });
  }

  {
    const s = d.slide("1교시 확인 질문", { tag: "1교시 · 정리" });
    d.bullets(s, [
      "① FP16 의 가장 큰 수가 65,504 인 이유를 지수·가수 비트로 설명하면?",
      "② 기울기 3×10⁻⁹ 를 FP16 에 넣으면? BF16 이라면?",
      "③ FP16 에서 2048 + 1 이 2048 이 되는 이유는?",
      "④ BF16 은 FP16 보다 무엇이 좋고 무엇이 나쁜가?",
    ], { x: 0.6, y: 1.7, w: 12.1, h: 3.8, size: 22, gap: 20 });
    d.text(s, "답은 해설집 1교시 끝에 있다.", { x: 0.6, y: 6.0, w: 12.1, h: 0.5, size: 15, color: C.muted });
  }
};
