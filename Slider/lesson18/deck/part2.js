// 2교시: 혼합 정밀도의 세 장치 (NumPy)
const { C } = require("./lib");
const { img, F, table } = require("./helpers");

module.exports = function part2(d, pres) {
  d.section("2교시", "혼합 정밀도의 세 가지 장치", "FP32 원본 가중치 · FP32 누적 · 손실 스케일링 · NumPy 로 처음부터 학습", "2교시 시작. 1교시에서 본 FP16 의 함정을 피하는 장치 세 가지를 하나씩 NumPy 로 확인하고, 셋을 모아 실제 학습을 해 본다.");

  {
    const s = d.slide("혼합 정밀도의 생각: 일을 나눈다", { tag: "2교시 · 큰 그림" });
    F(d, s, "계산량이 많고 반올림에 너그러운 일 → 16비트,   작은 값이 중요한 일 → 32비트", { x: 0.6, y: 1.5, w: 12.1, h: 0.85, size: 21, fill: C.tealL });
    table(s, ["16비트 (빠르게)", "32비트 (조심스럽게)"], [
      ["행렬 곱, 합성곱 (계산의 대부분)", "가중치 원본과 갱신 (장치 ①)"],
      ["활성값 저장", "많은 수를 더하는 합계·평균 (장치 ②)"],
      ["", "손실, softmax, 정규화(LayerNorm 등)"],
      ["", "기울기를 FP16 으로 다룰 때는 손실 스케일링 (장치 ③)"],
    ], { x: 0.6, y: 2.65, w: 12.1, colW: [6.05, 6.05], fontSize: 16, rowH: 0.6 });
    d.text(s, "비유: 공사장에서 벽돌 나르기는 많은 사람이 빠르게(16비트), 설계도 치수 계산은 정밀하게(32비트).", { x: 0.6, y: 6.1, w: 12.1, h: 0.6, size: 16, color: C.muted });
  }

  {
    const s = d.slide("장치 ①: 가중치 원본은 FP32 (Step 3)", { tag: "2교시 · 실습 step3_master_weights.py" });
    d.code(s, [
      "w16, w32 = np.float16(1.0), np.float32(1.0)",
      "for _ in range(1000):",
      "    w16 = np.float16(w16 - np.float16(1e-4))   # FP16 에 바로 갱신",
      "    w32 = np.float32(w32 - np.float32(1e-4))   # FP32 원본에 갱신",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.9, size: 15, title: "step3_master_weights.py" });
    d.code(s, ["[갱신 1000번] 정답 0.9   FP16 가중치 1.0000   FP32 가중치 0.9000"], { x: 0.6, y: 3.55, w: 12.1, h: 0.8, size: 15, title: "실행 결과" });
    d.bullets(s, [
      { t: "1 근처의 FP16 눈금 간격(약 0.0005~0.001)보다 작은 갱신은 반올림되어 매번 사라진다 = 묻힘", b: true },
      "학습률 × 기울기는 보통 아주 작다 → FP16 가중치는 '학습이 멈춘다'",
      "해결: FP32 원본(master) 가중치에 갱신하고, 계산할 때만 FP16 복사본을 쓴다",
    ], { x: 0.6, y: 4.6, w: 12.1, h: 2.2, size: 17 });
  }

  {
    const s = d.slide("장치 ②: 더하기는 FP32 로 (Step 3)", { tag: "2교시 · 실습 step3_master_weights.py" });
    table(s, ["실험", "정답", "FP16 으로 누적", "FP32 로 누적"], [
      ["0.01 을 10,000번 더하기", "100", { text: "32.00", options: { bold: true, color: C.red } }, "100.00"],
      ["4096 길이 행렬 곱 (상대오차)", "-", { text: "1.5 × 10⁻³", options: { bold: true, color: C.red } }, "2.6 × 10⁻⁷"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [4.6, 1.6, 3.0, 2.9], fontSize: 16, rowH: 0.65 });
    d.bullets(s, [
      { t: "합이 32 에 이르면 눈금 간격이 0.03 이라 0.01 을 더해도 반올림으로 사라진다 → 거기서 멈춤", b: true },
      "그래서 텐서 코어는 'FP16 로 곱하고, FP32 로 더한다' (mixed-precision 행렬 곱)",
      "PyTorch autocast 는 합·평균·softmax·손실처럼 누적이 많은 연산을 자동으로 FP32 로 계산한다",
    ], { x: 0.6, y: 3.9, w: 12.1, h: 2.8, size: 17 });
  }

  {
    const s = d.slide("장치 ③: 손실 스케일링", { tag: "2교시 · 손실 스케일링" });
    F(d, s, "(S × L) 로 역전파 → 모든 기울기가 S 배 → FP16 에서 살아남는다 → FP32 에서 ÷ S", { x: 0.6, y: 1.5, w: 12.1, h: 0.85, size: 21, fill: C.orangeL });
    d.card(s, { x: 0.6, y: 2.65, w: 5.9, h: 2.5, fill: C.tealL, title: "왜 결과가 같을까?", tColor: C.teal, size: 16, body: "역전파는 곱셈의 연쇄라서 손실에 S 를 곱하면 모든 기울기가 정확히 S 배.\nS 를 2의 거듭제곱으로 고르면 곱하고 나누어도 반올림 오차가 없다 (지수만 바뀜)." });
    d.card(s, { x: 6.8, y: 2.65, w: 5.9, h: 2.5, fill: C.redL, title: "S 가 너무 크면?", tColor: C.red, size: 16, body: "큰 기울기가 65,504 를 넘어 inf.\n→ 그 걸음은 건너뛰고 S 를 반으로 줄인다.\n이것을 자동으로 하는 것이 '동적' 손실 스케일링." });
    d.text(s, "비유: 아주 작은 글씨를 복사기로 확대해서 옮겨 적고(FP16), 다 옮긴 뒤 원래 크기로 줄인다(FP32).", { x: 0.6, y: 5.5, w: 12.1, h: 0.8, size: 17, color: C.muted });
  }

  {
    const s = d.slide("Step 2: 스케일에 따라 살아남는 기울기", { tag: "2교시 · 실습 step2_loss_scaling.py" });
    img(s, "scaling", 0.6, 1.4, 6.2);
    table(s, ["S", "0 이 안 됨", "정밀도 온전", "넘침"], [
      ["2^0 (안 함)", "69.2%", "27.6%", "없음"],
      ["2^8", "99.2%", "57.9%", "없음"],
      ["2^16", "100%", "87.7%", "없음"],
      ["2^24", "-", "-", { text: "있음", options: { bold: true, color: C.red } }],
    ], { x: 7.1, y: 1.5, w: 5.6, colW: [1.6, 1.4, 1.5, 1.1], fontSize: 14, rowH: 0.5 });
    d.bullets(s, [
      { t: "기울기 10만 개, 크기 10⁻¹⁰ ~ 10⁻²", b: true },
      "'0 이 안 됨'이어도 비정상수면 유효숫자를 잃는다",
      "S 는 '작은 값 살리기'와 '큰 값 넘침' 사이의 줄타기 (실습 문제 3)",
    ], { x: 7.1, y: 4.2, w: 5.6, h: 2.6, size: 15 });
  }

  {
    const s = d.slide("Step 2: 동적 손실 스케일러 (GradScaler 의 속)", { tag: "2교시 · 실습 step2_loss_scaling.py" });
    d.code(s, [
      "class LossScaler:",
      "    def unscale(self, g16):",
      "        g = g16.astype(np.float32) / self.S      # 되돌리기는 FP32 에서",
      "        if not np.isfinite(g).all():             # inf/NaN 이 있으면",
      "            self.S *= self.backoff; self.good = 0  # S 를 반으로",
      "            return None                           # 이번 갱신은 건너뜀",
      "        self.good += 1",
      "        if self.good == self.interval:           # 오래 괜찮으면",
      "            self.S *= self.growth; self.good = 0  # S 를 두 배로",
      "        return g",
    ], { x: 0.6, y: 1.45, w: 7.6, h: 4.0, size: 13, title: "step2_loss_scaling.py" });
    d.code(s, ["S=2^24 → 건너뜀", "S=2^23 → 건너뜀", "S=2^22 → 갱신", "S=2^22 → 갱신", "S=2^22 → 갱신", "S=2^23 → 건너뜀", "S=2^22 → 갱신"], { x: 8.5, y: 1.45, w: 4.2, h: 4.0, size: 14, title: "실행 (interval=3)" });
    d.text(s, "PyTorch GradScaler 기본값: 처음 S = 2^16, 2000번 연속 괜찮으면 ×2, inf 가 나오면 ×0.5. 가끔 건너뛰는 것은 정상이다.", { x: 0.6, y: 5.75, w: 12.1, h: 0.8, size: 16, bold: true, color: C.teal });
  }

  {
    const s = d.slide("Step 4: 세 장치를 모아 NumPy 로 학습", { tag: "2교시 · 실습 step4_mixed_mlp_numpy.py" });
    d.code(s, [
      "h = lambda x: x.astype(np.float16).astype(np.float32)   # FP16 으로 반올림",
      "def mm(a, b, half):                     # 텐서 코어 흉내",
      "    return h(h(a) @ h(b)) if half else a @ b   # FP16 입력, FP32 누적, FP16 출력",
      "",
      "loss, g = loss_fn(s, y)                 # 손실은 FP32",
      "g = g * S                               # ③ 손실 스케일링",
      "...                                     # mm 으로 역전파",
      "g = {k: v / S for k, v in g.items()}    # ③ 되돌리기",
      "if inf 가 있으면: S /= 2; 건너뜀",
      "opt.step(p, g)                          # ① FP32 원본 가중치 갱신",
    ], { x: 0.6, y: 1.45, w: 8.6, h: 4.3, size: 13, title: "step4_mixed_mlp_numpy.py (간추림)" });
    d.explain(s, ["Fashion-MNIST, 784→128→10, Adam, 3 에폭", "숫자만 흉내 낸 것: NumPy 는 FP16 을 빠르게 계산하지 못한다", "(C) 순수 FP16: 가중치와 Adam 상태까지 FP16, 스케일링 없음"], { x: 9.5, y: 1.45, w: 3.3, h: 4.3 });
    d.text(s, "실행: python step4_mixed_mlp_numpy.py  (약 20초)", { x: 0.6, y: 6.05, w: 12.1, h: 0.5, size: 15, color: C.muted });
  }

  {
    const s = d.slide("Step 4 결과: 혼합은 되고, 순수 FP16 은 무너진다", { tag: "2교시 · 실습 결과" });
    table(s, ["방식", "에폭별 손실", "테스트 정확도", "비고"], [
      ["(A) FP32", "0.5491 → 0.4063 → 0.3642", "85.16%", "기준"],
      ["(B) 혼합 정밀도", "0.5479 → 0.4057 → 0.3639", "84.94%", "건너뜀 1번, 최종 S = 2^16"],
      ["(C) 순수 FP16", { text: "4번째 갱신에서 NaN", options: { bold: true, color: C.red } }, "12.72%", "학습 붕괴"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [2.6, 4.2, 2.0, 3.3], fontSize: 15, rowH: 0.6 });
    d.card(s, { x: 0.6, y: 4.1, w: 12.1, h: 2.6, fill: C.redL, title: "(C) 는 왜 무너졌나? (직접 추적)", tColor: C.red, size: 15, body: "Adam 의 v (기울기² 의 평균)를 FP16 으로 저장하자 첫 걸음 뒤 W1 의 94% 가 0 이 되었다 (사라짐).\n갱신량 = m ÷ (√v + ε) 에서 √v ≈ 0 이라 거대한 값 → 가중치 최댓값 0.04 → 259 → 손실 181 → NaN.\n(B) 와 (A) 의 0.22%p 차이는 시드 차이 수준이다 (Lesson 16 실습에서 시드만 바꿔도 0.75%p)." });
  }

  {
    const s = d.slide("2교시 확인 질문", { tag: "2교시 · 정리" });
    d.bullets(s, [
      "① FP16 가중치에 학습률 × 기울기를 바로 빼면 학습이 멈추는 이유는?",
      "② 손실에 S 를 곱해도 학습 결과가 바뀌지 않는 이유는?",
      "③ 동적 스케일러가 갱신을 '건너뛰는' 것은 버그인가?",
      "④ Adam 상태를 FP16 으로 저장하면 안 되는 이유는?",
    ], { x: 0.6, y: 1.7, w: 12.1, h: 3.8, size: 22, gap: 20 });
    d.text(s, "답은 해설집 2교시 끝에 있다.", { x: 0.6, y: 6.0, w: 12.1, h: 0.5, size: 15, color: C.muted });
  }
};
