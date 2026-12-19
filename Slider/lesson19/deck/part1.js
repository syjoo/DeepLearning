// 표지 · 로드맵 · 1교시: 전이 학습이란 무엇인가
const path = require("path");
const { C, FONT, IMG } = require("./lib");
const { img, F, table } = require("./helpers");

module.exports = function part1(d, pres) {
  {
    const s = pres.addSlide(); d.n += 1; s.background = { color: C.paper };
    s.addText("Lesson 19", { x: 0.9, y: 1.3, w: 11, h: 0.7, fontFace: FONT, fontSize: 28, bold: true, color: C.teal, margin: 0 });
    s.addText("Transfer Learning and Fine-Tuning", { x: 0.9, y: 2.0, w: 11.8, h: 1.0, fontFace: FONT, fontSize: 44, bold: true, color: C.ink, margin: 0 });
    s.addText("처음부터 배우지 않고, 이미 배운 것에서 출발한다", { x: 0.9, y: 3.1, w: 11.5, h: 0.6, fontFace: FONT, fontSize: 24, color: C.teal, bold: true, margin: 0 });
    s.addText("사전 학습 · 특징 추출 · 부분/전체 미세조정 · 층별 학습률 · 파국적 망각 · BatchNorm 함정 · NLP", { x: 0.9, y: 3.8, w: 11.8, h: 0.5, fontFace: FONT, fontSize: 18, color: C.muted, margin: 0 });
    ["사전 학습", "얼리기", "미세조정"].forEach((t, i) => d.box(s, t, { x: 0.9 + i * 3.0, y: 4.8, w: 2.8, h: 0.7, fill: [C.tealL, C.orangeL, C.greenL][i], size: 18, bold: true }));
    s.addText("튜링랩 프로그래밍학원\nTuringLab. Programming Academy", { x: 0.9, y: 5.9, w: 6, h: 0.7, fontFace: FONT, fontSize: 14, color: C.ink, margin: 0 });
    s.addImage({ path: path.join(IMG, "logo.png"), x: 9.5, y: 6.0, w: 3.0, h: 3.0 * 118 / 756 });
    s.addNotes("오늘 3시간: 1교시 전이 학습의 원리와 세 가지 전략, 2교시 NumPy 로 직접 비교(환경 거리·학습률·망각), 3교시 PyTorch ResNet18 · BatchNorm 함정 · 층별 학습률 · NLP. 수치는 강의자 PC(RTX 4060 Ti)에서 측정했다.");
  }

  {
    const s = d.slide("오늘의 로드맵: 3교시 (50분 수업 + 10분 휴식) × 3", { tag: "OVERVIEW" });
    table(s, ["교시", "주제", "직접 해보는 것"], [
      [{ text: "1교시", options: { bold: true } }, "전이 학습이란 · 층마다 배우는 것이 다르다 · 세 가지 전략", "Step 1 (사전 학습, NumPy)"],
      [{ text: "2교시", options: { bold: true } }, "전략 비교 · 환경이 멀수록 더 풀어야 한다 · 학습률 · 파국적 망각", "Step 2 · 3 (NumPy)"],
      [{ text: "3교시", options: { bold: true } }, "ResNet18 미세조정 · 원본 코드의 함정 · 층별 학습률 · NLP", "Step 4 · 5 · 6 · 7 (PyTorch), 실습 문제"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [1.3, 6.8, 4.0], fontSize: 16, rowH: 0.75 });
    d.bullets(s, [
      { t: "목표 ① 전이 학습이 왜 되는지 층별 특징으로 설명할 수 있다", b: true },
      "목표 ② 데이터의 양과 환경의 거리에 따라 전략(얼릴 층)을 고를 수 있다",
      "목표 ③ 층별 학습률과 BatchNorm 처리를 포함해 PyTorch 로 미세조정할 수 있다",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, size: 17, gap: 5 });
  }

  {
    const s = d.slide("준비물", { tag: "OVERVIEW" });
    d.code(s, [
      "pip install numpy matplotlib torch torchvision transformers",
      "cd lesson19/code",
      "python step1_pretrain_numpy.py        # Step 1~3: NumPy 만, GPU 필요 없음",
      "python step4_resnet_strategies_torch.py   # Step 4~6: ResNet18 (GPU 권장)",
      "python step7_text_transfer_torch.py   # Step 7: 작은 BERT (처음 한 번 내려받음)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.3, size: 14, title: "터미널" });
    d.explain(s, ["Step 1~3 은 원리를 NumPy 로 직접 구현한다 (층별 얼리기와 층별 학습률 포함)", "Step 4~6 은 ImageNet 으로 학습된 ResNet18 가중치를 받는다 (약 45MB, 처음 한 번)", "Step 4~6 은 CPU 에서도 돌지만 느리다. Colab GPU 런타임을 쓰면 된다", "확인 환경: Python 3.11, PyTorch 2.5.1, torchvision 0.20.1, transformers 5.9"], { x: 0.6, y: 4.0, w: 12.1, h: 2.8, title: "알아 둘 것" });
  }

  d.section("1교시", "전이 학습이란 무엇인가", "처음부터 학습의 비용 · 층마다 배우는 것 · 사전 학습 모델 · 세 가지 전략", "1교시 시작. 질문: 고양이를 구별하도록 배운 사람은 강아지를 구별하는 법을 더 빨리 배울까?");

  {
    const s = d.slide("처음부터 학습하면 무엇이 드는가", { tag: "1교시 · 동기" });
    d.card(s, { x: 0.6, y: 1.55, w: 3.9, h: 3.0, fill: C.redL, title: "데이터", tColor: C.red, size: 15, body: "라벨이 붙은 수십만~수억 장.\n라벨을 붙이는 일 자체가 비싸다." });
    d.card(s, { x: 4.7, y: 1.55, w: 3.9, h: 3.0, fill: C.orangeL, title: "계산", tColor: C.orange, size: 15, body: "GPU 수십 장으로 수일~수주.\n전기와 시간이 든다." });
    d.card(s, { x: 8.8, y: 1.55, w: 3.9, h: 3.0, fill: C.purpleL, title: "조율", tColor: C.purple, size: 15, body: "학습률·구조·정규화를 수없이 시도해야 한다." });
    d.box(s, "대안: 누군가 이미 큰 데이터로 학습해 둔 모델(사전 학습 모델)에서 출발한다", { x: 0.6, y: 4.9, w: 12.1, h: 0.8, fill: C.tealL, size: 19, bold: true });
    d.text(s, "이 접근을 전이 학습(transfer learning), 새 과제에 맞게 가중치를 다시 다듬는 과정을 미세조정(fine-tuning)이라 한다.", { x: 0.6, y: 5.95, w: 12.1, h: 0.7, size: 17, bold: true, color: C.teal });
    s.addNotes("전이 학습 = 한 과제에서 얻은 지식을 다른 과제에 옮겨 쓰는 일. 미세조정은 그 방법 중 가중치를 다시 학습시키는 것.");
  }

  {
    const s = d.slide("층마다 배우는 것이 다르다", { tag: "1교시 · 핵심 가정" });
    img(s, "filters", 0.6, 1.5, 12.1);
    d.text(s, "ResNet18 의 첫 층(conv1) 필터 64개 (ImageNet 사전 학습, 7×7 크기, 직접 그린 그림): 가장자리·색 얼룩", { x: 0.6, y: 4.9, w: 12.1, h: 0.4, size: 13, color: C.muted });
    d.card(s, { x: 0.6, y: 5.35, w: 3.9, h: 1.45, fill: C.tealL, title: "앞쪽 층", tColor: C.teal, size: 14, body: "가장자리·질감 같은 일반적 특징 → 어디서나 쓸모 있다" });
    d.card(s, { x: 4.7, y: 5.35, w: 3.9, h: 1.45, fill: C.gray, title: "중간 층", tColor: C.muted, size: 14, body: "부분 모양 (바퀴, 눈, 옷깃)" });
    d.card(s, { x: 8.8, y: 5.35, w: 3.9, h: 1.45, fill: C.orangeL, title: "뒤쪽 층", tColor: C.orange, size: 14, body: "과제에 특화된 조합 → 새 과제에는 바꿔야 한다" });
    s.addNotes("원본 121쪽의 핵심 문장: early layers learn general-purpose features. 가장자리 필터는 개든 옷이든 쓸모가 있다. 그림은 make_images.py 가 torchvision 가중치에서 직접 만든 것.");
  }

  {
    const s = d.slide("자주 쓰는 사전 학습 모델", { tag: "1교시 · 모델" });
    table(s, ["분야", "모델", "주로 학습한 데이터"], [
      ["컴퓨터 비전", "ResNet, MobileNet, EfficientNet, ViT", "ImageNet (약 128만 장, 1000 클래스)"],
      ["자연어", "BERT, RoBERTa, DistilBERT, GPT", "대규모 텍스트 (위키백과 등)"],
      ["음성", "wav2vec, Whisper", "음성 파형·스펙트로그램"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [2.2, 5.2, 4.7], fontSize: 16, rowH: 0.75 });
    d.code(s, [
      "from torchvision.models import resnet18, ResNet18_Weights",
      "m = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)   # 한 줄로 불러온다",
      "# transformers:  AutoModel.from_pretrained(\"bert-base-uncased\")",
    ], { x: 0.6, y: 4.7, w: 12.1, h: 1.6, size: 14, title: "공개 저장소: Torchvision · Hugging Face Model Hub" });
    s.addNotes("원본은 pretrained=True 를 쓰지만 이 인자는 0.13 부터 폐기 예정이라 경고가 난다(Step 5 에서 확인). weights= 를 쓴다.");
  }

  {
    const s = d.slide("세 가지 전략: 얼리는 층의 수", { tag: "1교시 · 전략" });
    const L = ["앞쪽 층", "중간 층", "뒤쪽 층", "새 머리"];
    const rows = [["① 특징 추출", ["얼림", "얼림", "얼림", "학습"], C.tealL, "몸통 전체 고정, 머리만"], ["② 부분 미세조정", ["얼림", "얼림", "학습", "학습"], C.purpleL, "뒤쪽 층 + 머리"], ["③ 전체 미세조정", ["학습", "학습", "학습", "학습"], C.orangeL, "전부, 작은 학습률"]];
    L.forEach((t, j) => d.text(s, t, { x: 3.4 + j * 1.9, y: 1.5, w: 1.8, h: 0.35, size: 14, bold: true, color: C.muted, align: "center" }));
    rows.forEach(([n, st, f, note], i) => {
      d.text(s, n, { x: 0.6, y: 2.05 + i * 0.95, w: 2.7, h: 0.7, size: 17, bold: true, valign: "middle" });
      st.forEach((v, j) => d.box(s, v, { x: 3.4 + j * 1.9, y: 2.05 + i * 0.95, w: 1.8, h: 0.7, fill: v === "얼림" ? C.gray : f, size: 15, bold: v !== "얼림", color: v === "얼림" ? C.muted : C.ink }));
      d.text(s, note, { x: 11.1, y: 2.05 + i * 0.95, w: 1.7, h: 0.7, size: 12, color: C.muted, valign: "middle" });
    });
    d.bullets(s, [
      "머리(head) 는 항상 새로 만들어 학습한다: 원래 과제의 클래스 수와 새 과제의 클래스 수가 다르기 때문이다",
      "얼릴수록 안정적이고 빠르고 적은 데이터로 되지만 유연성이 낮다. 풀수록 유연하지만 데이터가 적으면 과적합·망각 위험이 크다",
      "무엇이 최선인지는 데이터의 양과, 새 과제가 사전 학습 환경과 얼마나 가까운가에 달렸다 (2교시 실험)",
    ], { x: 0.6, y: 5.0, w: 12.1, h: 1.8, size: 15, gap: 5 });
    s.addNotes("원본 122쪽의 세 전략. 'Each approach balances flexibility and stability.'");
  }

  {
    const s = d.slide("미세조정 4단계 (원본의 절차)", { tag: "1교시 · 절차" });
    ["① 사전 학습 모델 불러오기", "② 얼릴 층의 requires_grad = False", "③ 출력층(머리) 교체", "④ 머리부터 학습, 필요하면 점진적으로 해동"].forEach((t, i) => d.box(s, t, { x: 0.6 + i * 3.05, y: 1.6, w: 2.9, h: 1.0, fill: [C.tealL, C.purpleL, C.orangeL, C.greenL][i], size: 15, bold: true }));
    d.code(s, [
      "model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)        # ① 불러오기",
      "for p in model.parameters(): p.requires_grad = False             # ② 전부 얼림",
      "model.fc = nn.Linear(512, 10)                                    # ③ 새 머리 (새 층은 자동으로 학습 대상)",
      "opt = torch.optim.Adam(model.fc.parameters(), lr=1e-3)            # ④ 머리만 옵티마이저에",
    ], { x: 0.6, y: 3.0, w: 12.1, h: 2.1, size: 13, title: "원본의 4단계를 최신 API 로 (Step 4 에서 완성)" });
    d.text(s, "원본은 ④ 에서 η = 1e-4 를 권하지만, 새 머리는 몸통보다 큰 η 가 맞다. 이 모순은 2교시 Step 3 과 3교시에서 다룬다.", { x: 0.6, y: 5.4, w: 12.1, h: 0.9, size: 16, bold: true, color: C.orange });
  }

  {
    const s = d.slide("Step 1: NumPy 로 사전 학습 만들기", { tag: "1교시 · 실습 step1_pretrain_numpy.py" });
    d.code(s, [
      "p = fit(init(10, seed=0), xtr, ytr, epochs=5)        # 깨끗한 Fashion-MNIST 6만 장, 10종",
      "acc(p, xte, yte)             # 깨끗한 시험 사진",
      "acc(p, noisy(xte), yte)      # 같은 옷, 잡음이 낀 사진 (목표 과제의 환경)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.6, size: 14, title: "step1_pretrain_numpy.py (간추림)" });
    d.code(s, [
      "사전 학습 완료 (깨끗한 60000장 5에폭): 깨끗한 시험 0.864",
      "그대로 잡음 사진에 적용(전이 없이): 시험 0.251  ← 환경이 바뀌면 무너진다",
    ], { x: 0.6, y: 3.3, w: 12.1, h: 1.3, size: 15, title: "실행 결과" });
    d.explain(s, ["모델은 784→128→64→10 의 MLP. 앞의 두 층이 몸통, 마지막 층이 머리다", "목표 과제: 클래스는 같고 사진에 잡음이 낀 환경, 라벨은 클래스당 20장 (모두 200장)", "그대로 쓰면 0.25 → 몸통을 목표 환경에 맞게 어느 정도 바꿔야 한다"], { x: 0.6, y: 4.85, w: 12.1, h: 1.95, title: "읽는 법" });
    s.addNotes("transfer_np.py 는 층별 얼리기와 층별 학습률을 지원하는 Adam 을 포함한다. 원본의 Fashion-MNIST 예제를 NumPy 로 옮기되, 원천 과제에 사전 학습한 것을 우리가 직접 만든다.");
  }

  {
    const s = d.slide("1교시 확인 질문", { tag: "1교시 · 정리" });
    d.bullets(s, [
      "전이 학습에서 앞쪽 층은 재사용하고 뒤쪽 층은 바꾸는 이유는?",
      "새 과제의 클래스가 5개일 때 왜 머리를 새로 만드는가?",
      "특징 추출·부분·전체 미세조정은 각각 무엇을 얼리는가?",
      "잡음 사진에서 사전 학습 모델이 0.25 로 무너진 것은 무엇을 뜻하는가? (힌트: 환경의 거리)",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 3.6, size: 20, gap: 14 });
    d.box(s, "10분 휴식", { x: 0.6, y: 5.5, w: 12.1, h: 0.9, fill: C.tealL, size: 22, bold: true });
    s.addNotes("답: 앞쪽은 일반적 특징이라 재사용, 뒤쪽은 과제 특화. 클래스 수가 달라 출력 크기가 다르다. 0.25 는 사전 학습만으로는 부족하며 환경이 멀수록 더 많은 층을 조정해야 함을 예고.");
  }
};
