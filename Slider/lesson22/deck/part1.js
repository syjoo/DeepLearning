// 표지 · 로드맵 · 1교시: 전문 분야 지도 + 비전
const path = require("path");
const { C, FONT, IMG } = require("./lib");
const { table } = require("./helpers");

module.exports = function part1(d, pres) {
  {
    const s = pres.addSlide(); d.n += 1; s.background = { color: C.paper };
    s.addText("Lesson 22", { x: 0.9, y: 1.3, w: 11, h: 0.7, fontFace: FONT, fontSize: 28, bold: true, color: C.teal, margin: 0 });
    s.addText("Advancing into Specialized Domains", { x: 0.9, y: 2.0, w: 11.8, h: 1.0, fontFace: FONT, fontSize: 42, bold: true, color: C.ink, margin: 0 });
    s.addText("데이터의 모양이 모델을 고른다: 이미지 · 텍스트 · 표 · 시계열", { x: 0.9, y: 3.1, w: 11.5, h: 0.6, fontFace: FONT, fontSize: 24, color: C.teal, bold: true, margin: 0 });
    s.addText("CNN · Transformer · RAG · XGBoost · MLP · permutation importance · GRU · LSTM · TCN · 기준선 · 데이터 누수", { x: 0.9, y: 3.8, w: 11.8, h: 0.5, fontFace: FONT, fontSize: 18, color: C.muted, margin: 0 });
    ["비전 · 언어", "표 데이터", "시계열"].forEach((t, i) => d.box(s, t, { x: 0.9 + i * 3.0, y: 4.8, w: 2.8, h: 0.7, fill: [C.tealL, C.orangeL, C.greenL][i], size: 18, bold: true }));
    s.addText("튜링랩 프로그래밍학원\nTuringLab. Programming Academy", { x: 0.9, y: 5.9, w: 6, h: 0.7, fontFace: FONT, fontSize: 14, color: C.ink, margin: 0 });
    s.addImage({ path: path.join(IMG, "logo.png"), x: 9.5, y: 6.0, w: 3.0, h: 3.0 * 118 / 756 });
    s.addNotes("오늘 3시간: 1교시 전문 분야 지도와 비전(합성곱, CNN 대 MLP), 2교시 언어(순서와 어텐션, 검색 기반 생성 RAG), 3교시 표 데이터와 시계열(불균형, 설명, 기준선, 데이터 누수). 모든 실험은 작은 데이터이며 수치는 강의자 PC 에서 측정했다.");
  }

  {
    const s = d.slide("오늘의 로드맵: 3교시 (50분 수업 + 10분 휴식) × 3", { tag: "OVERVIEW" });
    table(s, ["교시", "주제", "직접 해보는 것"], [
      [{ text: "1교시", options: { bold: true } }, "전문 분야 지도 · 이미지의 공간 구조 · 합성곱 · CNN 과 MLP 의 차이", "Step 1 (NumPy), Step 2 (PyTorch)"],
      [{ text: "2교시", options: { bold: true } }, "텍스트의 순서와 문맥 · 어텐션과 위치 정보 · 검색 기반 생성(RAG)", "Step 3 (NumPy + 임베딩 모델)"],
      [{ text: "3교시", options: { bold: true } }, "표 데이터(불균형·결측·설명) · 시계열(기준선·누수·GRU/LSTM/TCN) · 길 고르기", "Step 4~7, 실습 문제"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [1.3, 7.2, 3.6], fontSize: 16, rowH: 0.75 });
    d.bullets(s, [
      { t: "목표 ① 데이터의 구조(공간·순서·열·시간)가 모델 선택을 어떻게 이끄는지 실험으로 설명할 수 있다", b: true },
      "목표 ② 분야마다 '조용히 틀리는 함정'(불균형 정확도, 시계열 누수, 위치 정보)을 알아보고 피할 수 있다",
      "목표 ③ 새 문제를 만났을 때 기준선부터 세우고 알맞은 출발점을 고를 수 있다",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, size: 17, gap: 5 });
  }

  {
    const s = d.slide("준비물", { tag: "OVERVIEW" });
    d.code(s, [
      "pip install numpy torch torchvision xgboost transformers",
      "cd lesson22/code",
      "python step1_vision_numpy.py        # Step 1, 3, 4, 6: NumPy 만",
      "python step2_cnn_torch.py           # Step 2, 5, 7: PyTorch (GPU 가 있으면 사용, CPU 로도 돈다)",
      "python step3_language_numpy.py      # ④ 는 임베딩 모델을 처음 한 번 내려받는다 (약 90 MB)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.3, size: 13, title: "터미널" });
    d.explain(s, ["평가 지표(정밀도·재현율·AP)와 permutation importance 는 NumPy 로 직접 구현했다 (tabular.py)", "xgboost 는 Step 5 에서만 필요하다", "데이터는 Fashion-MNIST 외에는 모두 코드로 만든 합성 데이터다. 정답을 알고 있어 '모델이 무엇을 배웠나'를 검증할 수 있지만, 실제 데이터의 결과를 보장하지는 않는다", "원본이 소개하는 YOLO, DETR, U-Net, SAM, BERT, GPT, LLaMA, TabNet, TFT, Mamba 는 직접 학습·실행하지 않았다. 개념만 다룬다"], { x: 0.6, y: 4.0, w: 12.1, h: 2.8, title: "알아 둘 것" });
  }

  d.section("1교시", "전문 분야 지도와 비전", "구조에 맞는 모델 · 합성곱을 손으로 · 위치 찾기 · 픽셀을 섞으면 · CNN 과 MLP", "1교시 시작. 질문: 이미지를 한 줄로 펴서 MLP 에 넣어도 분류가 된다. 그럼 CNN 은 왜 필요한가?");

  {
    const s = d.slide("왜 분야가 나뉘는가: 모델은 데이터의 구조에 맞춰 만든다", { tag: "1교시 · 동기" });
    d.card(s, { x: 0.6, y: 1.55, w: 3.9, h: 2.6, fill: C.tealL, title: "이미지 모델 → 텍스트", tColor: C.teal, size: 15, body: "이웃 픽셀이 관련 있다는 가정을 쓰는 모델은 단어의 순서와 문맥을 다루지 못한다 (원본 138쪽)." });
    d.card(s, { x: 4.7, y: 1.55, w: 3.9, h: 2.6, fill: C.orangeL, title: "표 모델 → 시계열", tColor: C.orange, size: 15, body: "행을 서로 독립으로 보는 표 모델은 '앞의 값이 뒤의 값에 영향을 준다'는 시간 구조를 놓친다." });
    d.card(s, { x: 8.8, y: 1.55, w: 3.9, h: 2.6, fill: C.purpleL, title: "선택의 기준", tColor: C.purple, size: 15, body: "좋아하는 알고리즘이 아니라 데이터의 구조와 과제의 성격이 기준이다." });
    d.box(s, "'유행'이 아니라 '데이터의 모양'으로 도구를 고른다 (원본 142쪽)", { x: 0.6, y: 4.5, w: 12.1, h: 0.9, fill: C.tealL, size: 20, bold: true });
    d.text(s, "이 수업의 방식: 분야마다 작은 실험을 해서, 구조를 쓰는 모델과 안 쓰는 모델의 차이를 직접 숫자로 본다. 그리고 분야마다 '조용히 틀리는 함정'을 하나씩 확인한다.", { x: 0.6, y: 5.7, w: 12.1, h: 1.0, size: 16, color: C.muted });
  }

  {
    const s = d.slide("데이터 지도: 네 가지 모양", { tag: "1교시 · 개념" });
    table(s, ["데이터", "구조", "시작점 (원본의 규칙)", "대표 모델 (원본)", "이 수업 실습"], [
      [{ text: "이미지", options: { bold: true } }, "공간 · 지역성", "합성곱 모델", "CNN, YOLO, DETR, U-Net, SAM", "Step 1, 2"],
      [{ text: "텍스트", options: { bold: true } }, "순서 · 문맥", "Transformer", "BERT, T5, GPT, LLaMA, RAG", "Step 3"],
      [{ text: "표", options: { bold: true } }, "열 · 범주 · 결측", "앙상블 또는 MLP", "XGBoost, LightGBM, TabNet, FT-Transformer", "Step 4, 5"],
      [{ text: "시계열", options: { bold: true } }, "시간 순서", "순환·Transformer 계열", "LSTM, GRU, TCN, TFT, Mamba", "Step 6, 7"],
    ], { x: 0.6, y: 1.5, w: 12.1, colW: [1.4, 2.2, 2.6, 3.7, 2.2], fontSize: 12, rowH: 0.65 });
    d.bullets(s, [
      "원본은 이 네 가지를 '전문화의 가장 흔한 방향'으로 소개한다 (원본 138쪽)",
      "경계는 흐려지고 있다: 이미지·텍스트를 함께 쓰는 모델, 표 데이터에 Transformer 를 쓰는 연구 등. 그러나 출발점을 정하는 기준은 같다",
    ], { x: 0.6, y: 5.5, w: 12.1, h: 1.4, size: 15, gap: 6 });
  }

  {
    const s = d.slide("이미지의 구조: 공간, 지역성, 계층", { tag: "1교시 · 개념" });
    d.card(s, { x: 0.6, y: 1.55, w: 3.9, h: 2.7, fill: C.tealL, title: "공간 구조", tColor: C.teal, size: 15, body: "고양이의 귀는 눈 위쪽에 있다. '어디에 무엇이 있는가'가 의미다. 28×28 = 784 칸은 줄이 아니라 격자다." });
    d.card(s, { x: 4.7, y: 1.55, w: 3.9, h: 2.7, fill: C.orangeL, title: "지역성", tColor: C.orange, size: 15, body: "가까운 픽셀끼리 관련이 깊다(선, 모서리). 작은 필터(3×3)로 이웃만 보고, 같은 필터를 모든 위치에 재사용한다." });
    d.card(s, { x: 8.8, y: 1.55, w: 3.9, h: 2.7, fill: C.purpleL, title: "계층", tColor: C.purple, size: 15, body: "선·모서리 → 무늬 → 부품 → 물체. 층을 쌓아 단순한 특징에서 복잡한 특징을 만든다 (Lesson 19 의 필터 시각화)." });
    d.bullets(s, [
      "합성곱(convolution)의 뜻: 작은 격자(필터)를 이미지 위에서 한 칸씩 옮기며 '겹치는 칸끼리 곱해서 더한' 값을 모은다",
      "파라미터가 적다: Conv2d(1, 16, 3) 은 16 × (3×3) + 16 = 160 개. 입력 이미지가 커져도 변하지 않는다 (실습 문제 1)",
      "원본: 이미지는 '구조적 출력'도 필요하다. 결함이 있나(분류) + 어디에 있나(위치)는 다른 문제다 (원본 139쪽)",
    ], { x: 0.6, y: 4.5, w: 12.1, h: 2.3, size: 15, gap: 8 });
  }

  {
    const s = d.slide("Step 1 ①: 합성곱을 손으로 구현하고 결함을 찾는다", { tag: "1교시 · 실습 step1_vision_numpy.py" });
    d.code(s, [
      "def conv2d(img, k):                                  # 'valid' 합성곱(상호상관)",
      "    kh, kw = k.shape;  H, W = img.shape",
      "    out = np.zeros((H - kh + 1, W - kw + 1))",
      "    for i in range(out.shape[0]):",
      "        for j in range(out.shape[1]):",
      "            out[i, j] = (img[i:i+kh, j:j+kw] * k).sum()   # 겹치는 칸끼리 곱해 더한다",
      "    return out",
      "",
      "K = np.full((5, 5), -1/16);  K[1:4, 1:4] = 1/9;  K -= K.mean()   # 가운데 +, 둘레 −, 합 0",
      "r = conv2d(part, K)                                  # 흠집 있는 곳에서 값이 커진다",
      "has_defect = r.max() > thr;   y, x = np.unravel_index(r.argmax(), r.shape)   # 있는가 / 어디에",
    ], { x: 0.6, y: 1.45, w: 8.3, h: 5.4, size: 11, title: "step1 ① (간추림)" });
    d.explain(s, ["이미지는 32×32 합성 '부품 표면': 완만한 밝기 변화 + 잡음 + (있다면) 3×3 밝은 흠집", "필터의 합이 0 이므로 완만한 밝기에는 반응이 0 에 가깝고, 주변보다 밝은 작은 점에만 반응한다", "r.max() 는 '있는가'(분류), r.argmax() 는 '어디에'(위치)에 쓴다", "딥러닝에서는 이 필터의 숫자를 사람이 정하지 않고 학습으로 얻는다"], { x: 9.1, y: 1.45, w: 3.6, h: 5.4, title: "코드 읽는 법", size: 12 });
  }

  {
    const s = d.slide("Step 1 ① 결과: '있는가'와 '어디에'", { tag: "1교시 · 실행 결과" });
    d.code(s, [
      "정상 100장 최대 반응 0.038 → 문턱값 0.046",
      "흠집 100장 중 검출 100장, 위치 오차(맨해튼 거리) 평균 0.00 칸, 최대 0 칸",
      "정상 100장 중 오검출 0장",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.7, size: 13, title: "python step1_vision_numpy.py" });
    table(s, ["과제", "출력", "예"], [
      ["분류", "클래스 하나 (+ 확률)", "결함 있음 / 없음"],
      ["객체 검출", "상자 좌표 + 클래스", "결함의 위치 상자 (YOLO, DETR)"],
      ["분할", "픽셀마다 클래스", "결함의 정확한 모양 (U-Net, SAM)"],
    ], { x: 0.6, y: 3.4, w: 7.2, colW: [1.6, 2.8, 2.8], fontSize: 13, rowH: 0.6 });
    d.explain(s, ["이 문제는 일부러 쉽게 만들었다(잡음이 작고 흠집이 뚜렷). 검출 100%, 위치 오차 0 은 '원리'를 보이는 값이지 실제 결함 검사 성능이 아니다", "문턱값은 정상 100장에서 정했고, 시험은 새로 만든 100장이다", "실제 검출·분할 모델(YOLO, DETR, U-Net, SAM)은 이 수업에서 학습·실행하지 않았다"], { x: 8.0, y: 3.4, w: 4.7, h: 3.4, title: "해석", size: 12 });
  }

  {
    const s = d.slide("Step 1 ②: 픽셀 위치를 섞으면? (MLP)", { tag: "1교시 · 실행 결과" });
    d.code(s, [
      "perm = np.random.default_rng(1).permutation(784)        # 모든 그림에 같은 섞기 규칙",
      "shuf = lambda a: a.reshape(len(a), -1)[:, perm].reshape(-1, 28, 28)",
      "",
      "원래 그림        시험 정확도 0.8516",
      "픽셀 섞은 그림   시험 정확도 0.8594",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.3, size: 13, title: "NumPy MLP (784→128→10), 3에폭" });
    d.explain(s, ["MLP 는 784 개 입력을 '그냥 숫자 784 개'로 본다. 어느 칸이 어느 칸의 이웃인지 모른다", "그래서 모든 그림에 같은 규칙으로 칸을 섞어도 정확도가 거의 같다 (0.8516 vs 0.8594, 차이는 시드 수준)", "사람의 눈에는 섞은 그림이 알아볼 수 없는데, MLP 에는 아무 차이가 없다. MLP 는 공간 구조를 쓰지 않는다는 증거다", "그렇다면 공간 구조를 쓰는 모델은 이 실험에서 손해를 볼 것이다 (다음 장)"], { x: 0.6, y: 3.95, w: 12.1, h: 2.9, title: "해석", size: 14 });
  }

  {
    const s = d.slide("Step 2: CNN 과 MLP, 같은 데이터·같은 학습", { tag: "1교시 · 실습 step2_cnn_torch.py" });
    d.code(s, [
      "def mlp():",
      "    return nn.Sequential(nn.Flatten(), nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10))",
      "",
      "def cnn():                                           # Conv → ReLU → Pool 을 두 번, 그다음 Linear",
      "    return nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),",
      "                         nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),",
      "                         nn.Flatten(), nn.Linear(32 * 7 * 7, 10))",
      "",
      "for f in (원래 그림, 픽셀 섞은 그림):               # 두 모델 모두 3에폭, Adam, 같은 시드",
      "    m = fit(make(), f(xtr), ytr, epochs=3);  acc = accuracy(m, f(xte), yte)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.4, size: 12, title: "step2 (간추림)" });
    d.explain(s, ["MaxPool2d(2): 2×2 칸 중 가장 큰 값만 남겨 크기를 절반으로 줄인다 (28 → 14 → 7)", "CNN 의 마지막 Linear 는 32×7×7 = 1568 개를 받는다. 이미지를 펴는(Flatten) 것은 맨 마지막에 한 번만 한다", "섞은 그림에서 CNN 의 '이웃 픽셀' 가정이 깨진다"], { x: 0.6, y: 5.05, w: 12.1, h: 1.8, title: "코드 읽는 법", size: 13 });
  }

  {
    const s = d.slide("Step 2 결과: 구조를 쓰는 모델의 이점", { tag: "1교시 · 실행 결과" });
    table(s, ["모델", "파라미터", "원래 그림", "픽셀 섞은 그림"], [
      [{ text: "MLP", options: { bold: true } }, { text: "101,770", options: { align: "center" } }, { text: "0.8508", options: { align: "center" } }, { text: "0.8507", options: { align: "center" } }],
      [{ text: "CNN", options: { bold: true } }, { text: "20,490", options: { align: "center" } }, { text: "0.8766", options: { align: "center", bold: true, color: C.green } }, { text: "0.8473", options: { align: "center", bold: true, color: C.red } }],
    ], { x: 0.6, y: 1.5, w: 7.4, colW: [1.4, 1.8, 2.0, 2.2], fontSize: 16, rowH: 0.7 });
    d.explain(s, ["CNN 은 파라미터가 5분의 1 인데 원래 그림에서 더 높다 (0.8766 vs 0.8508)", "그림을 섞으면 CNN 의 이점이 사라진다 (0.8473). MLP 는 변화가 없다", "즉 CNN 의 강점은 '공간 구조라는 가정이 맞을 때' 나온다. 가정이 틀린 데이터에서는 이점이 없다", "한계: 3에폭, 시드 하나, 작은 모델. 차이(약 0.026)의 크기는 더 길게 학습하면 달라질 수 있다"], { x: 8.2, y: 1.5, w: 4.5, h: 4.4, title: "해석", size: 12 });
    d.box(s, "모델의 가정(귀납적 편향)이 데이터의 구조와 맞으면 적은 파라미터로 더 잘한다", { x: 0.6, y: 3.9, w: 7.4, h: 1.2, fill: C.tealL, size: 17, bold: true });
    d.text(s, "측정: RTX 4060 Ti, PyTorch 2.5.1. 같은 코드를 다시 돌리면 소수 셋째 자리가 조금 달라질 수 있다.", { x: 0.6, y: 6.2, w: 12.1, h: 0.5, size: 13, color: C.muted });
  }

  {
    const s = d.slide("비전의 과제와 모델 (원본 139쪽, 실행하지 않음)", { tag: "1교시 · 개념" });
    table(s, ["과제", "질문", "출력", "원본이 드는 모델"], [
      [{ text: "분류", options: { bold: true } }, "무엇이 있나", "클래스", "CNN"],
      [{ text: "검출", options: { bold: true } }, "무엇이 어디에", "상자 + 클래스 (bounding box 회귀)", "YOLO, DETR"],
      [{ text: "분할", options: { bold: true } }, "어느 픽셀이 무엇", "픽셀별 클래스 (마스크)", "U-Net, SAM"],
    ], { x: 0.6, y: 1.5, w: 12.1, colW: [1.5, 3.0, 4.2, 3.4], fontSize: 14, rowH: 0.6 });
    d.bullets(s, [
      "원본의 제조 사례: '결함이 있나'뿐 아니라 '이미지 안 어디'까지 알려 달라면 분류가 아니라 공간 위의 구조적 출력이며, 특화된 모델이 필요하다",
      "이 수업에서는 YOLO, DETR, U-Net, SAM 을 학습하거나 실행하지 않았다. Step 1 ① 의 '있는가/어디에'는 원리만 보인 것이다",
      "요즘은 Vision Transformer 도 널리 쓰인다. 원본의 규칙(이미지는 합성곱 모델에서 시작)은 출발점이며 유일한 답이 아니다",
    ], { x: 0.6, y: 4.6, w: 12.1, h: 2.3, size: 15, gap: 8 });
  }

  {
    const s = d.slide("1교시 확인 질문", { tag: "1교시 · 정리" });
    d.bullets(s, [
      "① 이미지·텍스트·표·시계열은 각각 어떤 구조를 가지는가?",
      "② 합성곱 필터의 합을 0 으로 만들면 어떤 입력에 반응하지 않는가?",
      "③ 픽셀 위치를 섞어도 MLP 정확도가 변하지 않는 이유는? 같은 실험에서 CNN 이 손해를 보는 이유는?",
      "④ 분류, 검출, 분할은 출력이 어떻게 다른가?",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 4.0, size: 20, gap: 18 });
    d.text(s, "답: ①공간·순서와 문맥·열과 범주·시간 순서 ②완만하게 변하는(일정한) 밝기 ③MLP 는 이웃 관계를 쓰지 않음 / CNN 은 지역성 가정이 깨짐 ④클래스 하나 / 상자+클래스 / 픽셀별 클래스", { x: 0.6, y: 5.9, w: 12.1, h: 0.8, size: 14, color: C.muted });
  }
};
