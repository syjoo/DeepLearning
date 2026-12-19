// 3교시: PyTorch ResNet18 · 원본 코드의 함정 · 층별 학습률 · NLP
const { C } = require("./lib");
const { img, F, table } = require("./helpers");

module.exports = function part3(d, pres) {
  d.section("3교시", "PyTorch 로 미세조정하기", "ResNet18 · 입력 맞추기 · BatchNorm 함정 · 층별 학습률 · BERT 계열 NLP", "3교시 시작. 원본이 보여 준 ResNet18 + Fashion-MNIST 예제를 실제로 돌려 본다. 그대로는 돌아가지 않는다.");

  {
    const s = d.slide("원본 코드는 그대로 돌아가지 않는다", { tag: "3교시 · 원본 검토 · step5_pitfalls_torch.py" });
    d.code(s, [
      "model = resnet18(pretrained=True)      # 경고: 인자 'pretrained' 는 0.13 부터 폐기 예정",
      "model.fc = nn.Linear(512, 10)",
      "model(torch.zeros(2, 1, 28, 28))       # Fashion-MNIST 그대로 입력",
      "# RuntimeError: weight of size [64, 3, 7, 7], expected input[2, 1, 28, 28] to have 3 channels",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.9, size: 13, title: "원본 코드를 실행한 결과 (torchvision 0.20.1)" });
    table(s, ["원본에서 빠진 것", "이유", "해결 (torch_common.prep)"], [
      ["1채널 → 3채널", "conv1 이 RGB 3채널 입력을 기대", ".repeat(1, 3, 1, 1)"],
      ["크기 28 → 64", "ImageNet 은 224. 28 은 너무 작아 특징이 사라진다", "F.interpolate(size=64)"],
      ["ImageNet 정규화", "사전 학습 때와 같은 평균·표준편차를 써야 한다", "(x − mean) / std"],
    ], { x: 0.6, y: 3.6, w: 12.1, colW: [2.6, 5.6, 3.9], fontSize: 14, rowH: 0.65 });
    d.text(s, "pretrained=True 는 지금도 동작은 하지만 weights=ResNet18_Weights.IMAGENET1K_V1 로 쓴다.", { x: 0.6, y: 6.25, w: 12.1, h: 0.5, size: 15, bold: true, color: C.teal });
    s.addNotes("1채널 복제 대신 conv1 가중치의 세 채널을 합쳐 1채널 conv 로 바꿔도 출력이 같다(실습 문제 5).");
  }

  {
    const s = d.slide("Step 4: ResNet18 세 전략 + 처음부터", { tag: "3교시 · 실습 step4_resnet_strategies_torch.py" });
    d.code(s, [
      "m = make(pre, seed)         # 사전 학습 + fc 교체",
      "freeze(m, \"all\")            # fc 빼고 전부 얼림",
      "freeze(m, (\"conv1\",\"bn1\",\"layer1\",\"layer2\",\"layer3\"))  # layer4+fc",
      "train(m, x, y, [{\"params\": tr, \"lr\": lr}], epochs=5)",
    ], { x: 0.6, y: 1.45, w: 6.5, h: 2.3, size: 12, title: "step4 (간추림)" });
    img(s, "resnet", 7.3, 1.45, 5.4);
    table(s, ["전략", "학습 파라미터", "정확도 (3회 평균)"], [
      ["처음부터 (η=1e-3)", "11,181,642", "0.797"],
      ["특징 추출 (η=1e-3)", "5,130", "0.813"],
      ["부분: layer4 (η=3e-4)", "8,398,858", "0.842"],
      ["전체 (η=1e-4)", "11,181,642", "0.860"],
    ], { x: 0.6, y: 3.9, w: 6.5, colW: [2.9, 1.7, 1.9], fontSize: 12, rowH: 0.4 });
    d.text(s, "클래스당 200장(2000장), 64×64, 5에폭. 사전 학습만으로 +6점이고, 풀수록 좋아졌다.", { x: 7.3, y: 5.0, w: 5.4, h: 1.2, size: 12, color: C.ink });
    d.text(s, "특징 추출은 파라미터의 0.05% 만 학습하고도 처음부터보다 낫고, 시간도 약 1/3 이다.", { x: 0.6, y: 6.4, w: 12.1, h: 0.4, size: 14, bold: true, color: C.teal });
    s.addNotes("측정 환경: RTX 4060 Ti. 학습 시간은 처음부터 2.3초/회, 특징 추출 0.8초/회(마지막 회). 학습률은 전략별로 정했다. 학습률을 튜닝하지 않았으므로 전략 간 작은 차이는 신중하게 해석한다.");
  }

  {
    const s = d.slide("함정: 얼려도 BatchNorm 은 계속 변한다", { tag: "3교시 · 실습 step5_pitfalls_torch.py" });
    d.code(s, [
      "m = make(True); freeze(m, \"all\")        # requires_grad=False : 파라미터(γ, β)는 고정",
      "m.train()                               # 그런데 BatchNorm 은 train 모드에서 running_mean/var 를 갱신",
      "",
      "BN 평가 모드 고정=False: running_mean 이동 0.0345   시험 정확도 0.711",
      "BN 평가 모드 고정=True : running_mean 이동 0.0000   시험 정확도 0.802",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.4, size: 14, title: "얼린 몸통 + 머리만 학습 (3에폭)" });
    d.explain(s, ["running_mean·var 는 파라미터가 아니라 '버퍼'라서 requires_grad 와 무관하다", "Fashion 의 통계로 이동 평균이 바뀌면 몸통의 뒤 층이 기대하던 입력 분포가 어긋난다 → 0.802 → 0.711", "해결: 얼린 구간의 BatchNorm 만 eval() 로 (train() 호출 뒤에 다시 설정)"], { x: 0.6, y: 4.1, w: 12.1, h: 2.7, title: "왜, 어떻게" });
    s.addNotes("원본 4단계에는 이 내용이 없다. 구현: [mod.eval() for mod in m.modules() if isinstance(mod, nn.BatchNorm2d)]. 실습 문제 4 에서 BatchNorm1d 로 최소 예시를 확인한다.");
  }

  {
    const s = d.slide("Step 6: 층별 학습률 = 파라미터 그룹", { tag: "3교시 · 실습 step6_param_groups_torch.py" });
    d.code(s, [
      "opt = torch.optim.SGD([",
      "    {\"params\": body_params, \"lr\": 1e-4},      # 사전 학습된 몸통: 작게",
      "    {\"params\": m.fc.parameters(), \"lr\": 1e-2},  # 새 머리: 크게",
      "])",
      "# assert: 몸통 w1 == w0 − 1e-4·∇ ,  머리 f1 == f0 − 1e-2·∇   ← 식 (19.1) 그대로",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.2, size: 13, title: "step6 (간추림)" });
    table(s, ["설정 (전체 미세조정, 3회 평균)", "시험 정확도"], [
      ["전부 η = 1e-2", { text: "0.693  (망가진다)", options: { color: C.red, bold: true } }],
      ["전부 η = 1e-4", "0.860"],
      ["몸통 1e-4 · 머리 1e-3 (층별)", "0.857"],
      ["점진적 해동 (머리 → layer4 → 전체)", "0.845"],
    ], { x: 0.6, y: 3.9, w: 7.4, colW: [5.2, 2.2], fontSize: 14, rowH: 0.55 });
    d.text(s, "ResNet18 에서는 층별 학습률이 단일 η=1e-4 보다 낫지 않았다 (0.857 vs 0.860, 차이는 오차 범위). 이득은 새 머리가 클 때나 NumPy 실험(원천 능력 보존)처럼 망각이 문제일 때 나타난다. 핵심은 η 를 크게 잡으면 안 된다는 것이다.", { x: 8.2, y: 3.9, w: 4.5, h: 2.7, size: 13, color: C.ink });
    s.addNotes("정직한 보고: 층별 학습률이 항상 이기는 것은 아니다. 원본은 '새 층에 더 큰 η'를 말하지만 4단계에서는 머리에 1e-4 를 권해 서로 모순된다.");
  }

  {
    const s = d.slide("Step 7: NLP 에서의 전이 학습", { tag: "3교시 · 실습 step7_text_transfer_torch.py" });
    d.code(s, [
      "# 원본: BertForSequenceClassification.from_pretrained(\"bert-base-uncased\", num_labels=2)",
      "clf = AutoModelForSequenceClassification.from_pretrained(MODEL, num_labels=2)",
      "#  → 'classifier.weight | MISSING' : 몸통은 불러오고 머리만 새로 초기화된다",
      "feat = mean(enc(**batch).last_hidden_state)     # 문장 임베딩 = 사전 학습 특징",
      "f = logreg(feat_train, y)                       # 머리만 학습 = 특징 추출",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.4, size: 13, title: "step7 (간추림, 작은 BERT 계열 all-MiniLM-L6-v2, 22M)" });
    table(s, ["문장 12개로 학습, 시험 8문장", "정확도"], [
      ["사전 학습 특징 + 로지스틱 회귀", { text: "1.00", options: { bold: true, color: C.teal } }],
      ["단어 주머니 (처음부터)", "0.50  (시험 문장에 학습 어휘가 거의 없다)"],
    ], { x: 0.6, y: 4.1, w: 8.0, colW: [4.2, 3.8], fontSize: 14, rowH: 0.6 });
    d.text(s, "장난감 규모(시험 8문장)라 통계적 의미는 없다. '의미를 아는 몸통'이 있으면 적은 라벨로 된다는 방향만 본다. BERT-base 로는 MODEL 만 바꾼다.", { x: 8.8, y: 4.1, w: 3.9, h: 2.5, size: 13, color: C.muted });
    s.addNotes("원본 123쪽의 BERT 예. 이 수업에서는 이미 받아 둔 작은 모델로 돌렸다. 사전 학습 모델의 장점은 어휘가 겹치지 않아도 의미가 가까운 문장을 가깝게 두는 것.");
  }

  {
    const s = d.slide("실무 보충: 미세조정이 부담스러울 때", { tag: "3교시 · 보충" });
    table(s, ["방법", "무엇을 학습하나", "비고"], [
      ["특징 추출 + 선형 머리", "머리만", "가장 싸다. 기준선으로 먼저"],
      ["부분 미세조정", "뒤쪽 층 + 머리", "데이터가 적당할 때"],
      ["전체 미세조정", "전부 (작은 η)", "모델 크기만큼 메모리·저장 필요"],
      ["파라미터 효율 미세조정 (LoRA 등)", "아주 적은 추가 파라미터만", "원본에 없는 보충. 거대 모델에서 널리 쓰임. 이 수업에서는 실습하지 않는다"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [3.6, 3.2, 5.3], fontSize: 14, rowH: 0.6 });
    d.card(s, { x: 0.6, y: 5.55, w: 12.1, h: 1.3, fill: C.orangeL, title: "전이 학습이 오히려 해로울 때 (음의 전이)", tColor: C.orange, size: 15, body: "원천과 목표가 너무 멀면 사전 학습 특징이 방해가 된다. Step 2 의 잡음 사진에서 얼린 몸통(60.9)이 처음부터(63.5)보다 나빴다." });
  }

  {
    const s = d.slide("오늘의 요약", { tag: "3교시 · 정리" });
    d.bullets(s, [
      { t: "전이 학습: 앞쪽 층의 일반적 특징을 재사용하고, 뒤쪽 층과 머리를 새 과제에 맞춘다", b: true },
      "얼릴 층의 수: 데이터가 적고 환경이 가까우면 많이, 환경이 멀고 데이터가 많으면 적게",
      "학습률: 사전 학습된 층은 작게(망각 방지), 새 머리는 크게. 점진적 해동도 같은 목적",
      "함정: 입력 맞추기(채널·크기·정규화), 얼려도 변하는 BatchNorm 통계",
      "측정으로 판단: 항상 검증 성능으로 전략을 고른다",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 4.4, size: 20, gap: 14 });
  }
};
