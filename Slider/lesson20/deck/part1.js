// 표지 · 로드맵 · 1교시: 저장의 기본
const path = require("path");
const { C, FONT, IMG } = require("./lib");
const { table } = require("./helpers");

module.exports = function part1(d, pres) {
  {
    const s = pres.addSlide(); d.n += 1; s.background = { color: C.paper };
    s.addText("Lesson 20", { x: 0.9, y: 1.3, w: 11, h: 0.7, fontFace: FONT, fontSize: 28, bold: true, color: C.teal, margin: 0 });
    s.addText("Saving, Loading, and Versioning Models", { x: 0.9, y: 2.0, w: 11.8, h: 1.0, fontFace: FONT, fontSize: 42, bold: true, color: C.ink, margin: 0 });
    s.addText("학습한 결과를 잃지 않고, 다시 만들고, 안전하게 넘겨 준다", { x: 0.9, y: 3.1, w: 11.5, h: 0.6, fontFace: FONT, fontSize: 24, color: C.teal, bold: true, margin: 0 });
    s.addText("state_dict · safetensors · TorchScript · ONNX · torch.export · 버전 · manifest · 해시 · 재현 · 롤백", { x: 0.9, y: 3.8, w: 11.8, h: 0.5, fontFace: FONT, fontSize: 18, color: C.muted, margin: 0 });
    ["저장", "내보내기", "버전 관리"].forEach((t, i) => d.box(s, t, { x: 0.9 + i * 3.0, y: 4.8, w: 2.8, h: 0.7, fill: [C.tealL, C.orangeL, C.greenL][i], size: 18, bold: true }));
    s.addText("튜링랩 프로그래밍학원\nTuringLab. Programming Academy", { x: 0.9, y: 5.9, w: 6, h: 0.7, fontFace: FONT, fontSize: 14, color: C.ink, margin: 0 });
    s.addImage({ path: path.join(IMG, "logo.png"), x: 9.5, y: 6.0, w: 3.0, h: 3.0 * 118 / 756 });
    s.addNotes("오늘 3시간: 1교시 가중치 저장과 불러오기(NumPy, PyTorch state_dict), 2교시 pickle 의 위험과 내보내기 형식(TorchScript, ONNX, torch.export), 3교시 버전 관리(manifest, 해시, 재현, 롤백). 수치는 강의자 PC 에서 측정했다.");
  }

  {
    const s = d.slide("오늘의 로드맵: 3교시 (50분 수업 + 10분 휴식) × 3", { tag: "OVERVIEW" });
    table(s, ["교시", "주제", "직접 해보는 것"], [
      [{ text: "1교시", options: { bold: true } }, "무엇을 저장해야 하나 · 가중치 저장/복원 · 구조·전처리·eval() · 함정", "Step 1 (NumPy), Step 2 (PyTorch)"],
      [{ text: "2교시", options: { bold: true } }, "pickle 의 위험 · safetensors · TorchScript · ONNX · torch.export · 형식 고르기", "Step 2 ④, Step 3"],
      [{ text: "3교시", options: { bold: true } }, "버전 이름 · manifest · 해시 · 재현 · 비교 · 롤백 · 도구", "Step 4 · 5 (NumPy), 실습 문제"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [1.3, 6.8, 4.0], fontSize: 16, rowH: 0.75 });
    d.bullets(s, [
      { t: "목표 ① 모델을 '다시 쓸 수 있는 상태'로 저장하고 같은 출력이 나오는지 검증할 수 있다", b: true },
      "목표 ② 저장 형식의 용도와 위험(pickle, trace, 배치 고정)을 설명할 수 있다",
      "목표 ③ 버전·설명서·해시로 모델을 재현·비교·되돌릴 수 있다",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, size: 17, gap: 5 });
  }

  {
    const s = d.slide("준비물", { tag: "OVERVIEW" });
    d.code(s, [
      "pip install numpy torch onnx onnxruntime safetensors",
      "cd lesson20/code",
      "python step1_save_numpy.py             # Step 1, 4, 5: NumPy 만, GPU 필요 없음",
      "python step2_state_dict_torch.py       # Step 2, 3: PyTorch (CPU 로도 돈다)",
      "python step3_formats_torch.py          # onnx, onnxruntime 필요",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.3, size: 14, title: "터미널" });
    d.explain(s, ["Step 1, 4, 5 는 NumPy 로 저장·버전 관리의 원리를 직접 구현한다 (modelstore.py)", "Step 2, 3 은 원본의 CNN(Listing 20.6)을 그대로 쓴다", "torch 2.5.1 에서 ONNX 내보내기는 onnx 패키지가 없으면 오류가 난다 (원본에 설치 안내 없음)", "TensorFlow SavedModel 은 이 환경에 TF 가 없어 이번에 새로 실행하지 않았다 (Lesson 16 에서 확인한 내용을 인용)"], { x: 0.6, y: 4.0, w: 12.1, h: 2.8, title: "알아 둘 것" });
  }

  d.section("1교시", "무엇을, 어떻게 저장하나", "잃는 것 · 모델에 담기는 네 가지 · 가중치 저장과 복원 · 구조와 전처리 · eval()", "1교시 시작. 질문: 학습을 3시간 했는데 노트북이 꺼졌다. 무엇이 남아 있어야 하는가?");

  {
    const s = d.slide("저장하지 않으면 잃는 것", { tag: "1교시 · 동기" });
    d.card(s, { x: 0.6, y: 1.55, w: 3.9, h: 2.9, fill: C.redL, title: "시간", tColor: C.red, size: 15, body: "몇 시간~며칠의 학습 결과가 사라진다. 다시 학습해도 같은 결과가 나온다는 보장이 없다." });
    d.card(s, { x: 4.7, y: 1.55, w: 3.9, h: 2.9, fill: C.orangeL, title: "재현", tColor: C.orange, size: 15, body: "어떤 설정으로 만든 모델인지 모르면 '94% 가 나왔다'는 말은 확인할 수 없는 주장이다." });
    d.card(s, { x: 8.8, y: 1.55, w: 3.9, h: 2.9, fill: C.purpleL, title: "협업", tColor: C.purple, size: 15, body: "팀원·서버가 모델을 받아도 구조·전처리·환경을 모르면 쓸 수 없다. 배포 파이프라인이 깨진다." });
    d.box(s, "저장은 기술이 아니라 '미래의 나, 다음 사람에게 하는 약속'이다 (원본 126~127쪽)", { x: 0.6, y: 4.8, w: 12.1, h: 0.9, fill: C.tealL, size: 19, bold: true });
    d.text(s, "이 수업의 구성: 먼저 가중치를 안전하게 저장·복원하고, 다른 곳에서 쓰도록 내보내고, 마지막으로 버전과 설명서를 붙인다.", { x: 0.6, y: 5.95, w: 12.1, h: 0.7, size: 16, color: C.muted });
    s.addNotes("원본은 'Even a 94% accuracy result is meaningless if you can't reproduce it' 라고 한다. 이 수업의 CNN 은 3에폭에 0.878 이었다(Step 2). 94% 는 이 구조로 재현하지 못했다.");
  }

  {
    const s = d.slide("모델 하나에 담겨야 하는 네 가지", { tag: "1교시 · 개념" });
    [["가중치", "학습으로 얻은 숫자들\n(W1, b1, W2, b2 …)", C.tealL], ["구조", "층의 종류·크기·연결\n(784→128→10)", C.purpleL], ["전처리", "입력을 만드는 규칙\n(÷255, 28×28, 클래스 이름)", C.orangeL], ["환경", "만든 도구와 버전\n(Python, 라이브러리, 시드)", C.greenL]].forEach(([t, b, f], i) => {
      d.box(s, t, { x: 0.6 + i * 3.05, y: 1.6, w: 2.9, h: 0.7, fill: f, size: 19, bold: true });
      d.text(s, b, { x: 0.6 + i * 3.05, y: 2.45, w: 2.9, h: 1.0, size: 14, align: "center", color: C.ink });
    });
    table(s, ["빠지면", "생기는 일", "이 수업의 확인"], [
      ["구조", "숫자 묶음만 있고 어디에 끼울지 모른다. 모양이 다르면 오류", "Step 1 ②, Step 2 ②"],
      ["전처리", "오류 없이 조용히 엉뚱한 답을 낸다", "Step 1 ② (전치 정확도 0.07)"],
      ["환경", "같은 설정으로 다시 학습해도 다른 결과일 수 있다", "Step 5 ① (시드·설정 기록으로 재현)"],
    ], { x: 0.6, y: 3.9, w: 12.1, colW: [1.6, 6.5, 4.0], fontSize: 14, rowH: 0.5 });
    d.text(s, "가중치 파일 하나만으로는 모델을 쓸 수 없다. 나머지 셋은 설명서(manifest)에 적는다 (3교시).", { x: 0.6, y: 6.4, w: 12.1, h: 0.45, size: 15, bold: true, color: C.teal });
  }

  {
    const s = d.slide("Step 1: NumPy 로 저장하고 불러오기", { tag: "1교시 · 실습 step1_save_numpy.py" });
    d.code(s, [
      "np.savez(\"_w.npz\", **p)               # 이름 → 배열 (W1, b1, W2, b2) 을 한 파일에",
      "with np.load(\"_w.npz\") as z:",
      "    q = {k: z[k] for k in z.files}      # 복원",
      "np.array_equal(forward(q, xte)[0], forward(p, xte)[0])   # 같은 입력 → 같은 출력인가",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.8, size: 13, title: "step1 (간추림)" });
    d.code(s, [
      "학습 완료: 시험 정확도 0.8348",
      "① 복원한 모델의 출력이 원본과 비트까지 같은가: True   (파일 408 KB)",
      "③ float16 저장: 205 KB, 예측이 원본과 같은 비율 1.0000, 정확도 0.8348",
    ], { x: 0.6, y: 3.45, w: 12.1, h: 1.5, size: 14, title: "실행 결과" });
    d.explain(s, ["가중치는 '이름 붙은 배열들의 모음'일 뿐이다. 저장 = 모음을 파일로, 복원 = 파일에서 모음으로", "복원이 맞았는지는 '같은 입력의 출력이 같은가'로 확인한다 (정확도만 보면 우연히 맞을 수 있다)", "float16 으로 저장하면 크기가 반이 된다. 이 모델은 예측이 거의 안 바뀌었지만 모델마다 다르니 대조한다"], { x: 0.6, y: 5.15, w: 12.1, h: 1.7, title: "읽는 법" });
    s.addNotes("np.savez 는 pickle 을 쓰지 않는다(allow_pickle=False 가 기본). 반면 np.save(dict) 는 pickle 이라 allow_pickle=True 가 필요하다 → Lesson 17 코드에서 이런 방식이 쓰였다.");
  }

  {
    const s = d.slide("Step 1 ②: 구조와 전처리는 파일 어디에도 없다", { tag: "1교시 · 실습 결과" });
    d.code(s, [
      "② 구조가 다르면 오류: could not broadcast input array from shape (784,128) into shape (784,64)",
      "   구조는 배열 모양에서 읽어 낼 수 있다: {'W1': (784, 128), 'b1': (128,), 'W2': (128, 10), 'b2': (10,)}",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.4, size: 13, title: "구조: 모양이 다르면 오류로 알려 준다" });
    table(s, ["입력을 이렇게 넣으면", "시험 정확도"], [
      ["정상 (0~1, 28×28)", "0.8348"],
      ["÷255 를 잊음 (0~255)", "0.8242  (조금만 떨어진다)"],
      [{ text: "그림을 눕힘 (전치)", options: { color: C.red, bold: true } }, { text: "0.0696", options: { color: C.red, bold: true } }],
      [{ text: "흑백 반전", options: { color: C.red, bold: true } }, { text: "0.0991", options: { color: C.red, bold: true } }],
    ], { x: 0.6, y: 3.05, w: 7.0, colW: [4.0, 3.0], fontSize: 15, rowH: 0.55 });
    d.card(s, { x: 7.9, y: 3.05, w: 4.8, h: 3.2, fill: C.orangeL, title: "전처리는 소리 없이 틀린다", tColor: C.orange, size: 14, body: "구조 불일치는 오류로 드러나지만, 전처리 불일치는 오류 없이 점수만 무너진다.\n÷255 를 잊어도 덜 떨어지는 것은 이 ReLU MLP 의 성질이다. 모델마다 다르므로 믿지 말고 기록한다." });
    s.addNotes("실행 결과는 step1_save_numpy.py 의 출력. 정확도 0.07, 0.10 은 무작위(0.10)보다도 낮거나 같은 수준이다.");
  }

  {
    const s = d.slide("Step 2: PyTorch state_dict (원본 Listing 20.7)", { tag: "1교시 · 실습 step2_state_dict_torch.py" });
    d.code(s, [
      "torch.save(model.state_dict(), \"cnn_weights.pth\")                     # 저장: 이름 → 텐서",
      "m2 = Net()                                                            # 구조는 코드로 다시 만든다",
      "m2.load_state_dict(torch.load(\"cnn_weights.pth\", weights_only=True))  # 복원",
      "m2.eval()                                                             # 추론 전에는 eval()",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.9, size: 13, title: "저장과 복원" });
    d.code(s, [
      "{'net.0.weight': (16, 1, 3, 3), 'net.0.bias': (16,), 'net.3.weight': (10, 12544), 'net.3.bias': (10,)}",
      "복원한 모델과 원본의 출력이 같은가: True (비트까지)      시험 정확도 0.8784 (3에폭)",
    ], { x: 0.6, y: 3.55, w: 12.1, h: 1.3, size: 12, title: "실행 결과" });
    d.explain(s, ["state_dict 에는 층 이름과 텐서만 있다. 클래스 Net 의 코드가 있어야 복원할 수 있다", "원본은 weights_only 를 쓰지 않는다. torch 2.5.1 에서는 경고가 나고, 이유는 2교시에서 본다", "원본이 말한 94% 는 이 구조에서 재현되지 않았다 (3에폭 0.878, 10에폭 0.896: 따로 한 번 측정)"], { x: 0.6, y: 5.05, w: 12.1, h: 1.8, title: "읽는 법" });
  }

  {
    const s = d.slide("함정 두 가지: strict=False 와 eval()", { tag: "1교시 · 실습 step2_state_dict_torch.py" });
    d.card(s, { x: 0.6, y: 1.5, w: 5.9, h: 2.4, fill: C.redL, title: "strict=False 는 조용히 넘어간다", tColor: C.red, size: 14, body: "층 이름이 다르면(net → body) 아무것도 불러지지 않았는데도 오류가 없다. 반환값 missing 4개, unexpected 4개를 직접 확인해야 한다 (실습 문제 5)." });
    d.card(s, { x: 6.8, y: 1.5, w: 5.9, h: 2.4, fill: C.orangeL, title: "eval() 은 저장되지 않는다", tColor: C.orange, size: 14, body: "새로 만든 모델의 기본은 train 모드. BatchNorm 의 통계(running_mean 등)는 저장되지만 '모드'는 아니다." });
    d.code(s, [
      "③ BatchNorm 의 버퍼도 저장된다: ['2.running_mean', '2.running_var', '2.num_batches_tracked']",
      "   train 모드: 같은 입력을 두 번 넣으면 출력이 다르다(최대차 3.42), eval 모드: 0.00",
    ], { x: 0.6, y: 4.15, w: 12.1, h: 1.4, size: 13, title: "Dropout + BatchNorm 모델 실험" });
    d.text(s, "불러온 뒤에는 항상 model.eval() + torch.no_grad(). 원본의 CNN 은 Dropout·BatchNorm 이 없어 차이가 안 나지만, 습관으로 둔다.", { x: 0.6, y: 5.8, w: 12.1, h: 0.8, size: 16, bold: true, color: C.teal });
    s.addNotes("원본 Listing 20.7 은 model.eval() 을 호출한다(옳다). 다만 strict 와 eval 의 이유는 설명하지 않는다.");
  }

  {
    const s = d.slide("1교시 확인 질문", { tag: "1교시 · 정리" });
    d.bullets(s, [
      "모델 파일 하나에 담겨야 하는 네 가지는? 그중 가장 조용히 틀리는 것은?",
      "복원이 맞는지 '정확도'가 아니라 '같은 입력의 출력'으로 확인하는 이유는?",
      "state_dict 만 저장하면 무엇이 더 필요한가?",
      "load_state_dict(strict=False) 를 쓸 때 반드시 확인해야 하는 것은?",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 3.6, size: 20, gap: 14 });
    d.box(s, "10분 휴식", { x: 0.6, y: 5.5, w: 12.1, h: 0.9, fill: C.tealL, size: 22, bold: true });
    s.addNotes("답: 가중치·구조·전처리·환경, 전처리. 정확도는 우연히 비슷할 수 있고 출력 비교는 비트 단위로 검증된다. 구조를 만드는 클래스 코드. 반환된 missing_keys/unexpected_keys.");
  }
};
