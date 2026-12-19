// 마무리: 원본 검토 · 실습 문제 · 솔루션
const { C } = require("./lib");
const { table } = require("./helpers");

module.exports = function part4(d, pres) {
  d.section("마무리", "원본 검토 · 실습 문제 · 솔루션", "원본 자료의 보완점 · 직접 풀어 보는 문제 5개 · 풀이와 코드 검증", "원본 검토 결과를 보여 주고, 문제를 푼 뒤 솔루션으로 확인한다.");

  {
    const s = d.slide("원본 검토: 코드와 내용", { tag: "원본 검토" });
    table(s, ["원본의 내용", "문제", "이 자료의 처리"], [
      ["resnet18(pretrained=True)", "0.13 부터 폐기 예정, 경고 발생 (확인)", "weights=ResNet18_Weights.IMAGENET1K_V1"],
      ["Fashion-MNIST 를 ResNet18 에 그대로", "1채널 28×28 은 RuntimeError (확인)", "3채널 복제 · 64×64 · ImageNet 정규화 (prep)"],
      ["requires_grad=False 로 '얼림'", "BatchNorm 통계는 train() 에서 계속 변함 (0.802 → 0.711)", "얼린 구간 BN 을 eval() 로 (Step 5)"],
      ["머리 학습에 η=1e-4 권장 vs 새 층엔 더 큰 η", "한 문서 안에서 서로 모순", "층별 학습률로 분리 (Step 3, 6)"],
      ["BERT 예: bert-base-uncased", "약 440MB 내려받기 필요", "작은 BERT 계열로 실행, 교체 방법 안내 (Step 7)"],
      ["식 (19.1) 만 제시", "층별 η 의 실제 구현·효과가 없음", "param group 으로 구현, 한 걸음을 assert 로 검증"],
    ], { x: 0.6, y: 1.5, w: 12.1, colW: [3.8, 4.3, 4.0], fontSize: 13, rowH: 0.75 });
    s.addNotes("원본의 개념 설명 자체(앞 층 일반 특징, 세 전략)는 타당하다. 코드와 절차에 보완이 필요하다. 원본에 없는 '음의 전이'와 점진적 해동의 실험은 이 자료가 추가했다.");
  }

  {
    const s = d.slide("이 자료의 한계", { tag: "원본 검토" });
    d.bullets(s, [
      "NumPy 실험의 원천·목표 과제는 같은 Fashion-MNIST 에서 만든 것이다 (잡음으로 환경을 멀게 함). 실제 ImageNet 규모의 전이와는 다르다",
      "수치는 시드 3~5회 평균이며, 학습률·에폭은 전략별로 손으로 정했다. 작은 차이(1점 안팎)는 우열로 해석하지 않는다",
      "원본의 일반론 중 '미세조정이 항상 더 빠르고 정확하다'는 이 자료에서 확인되지 않았다: 먼 환경의 특징 추출은 처음부터보다 나빴다",
      "NLP 실험은 장난감 규모(시험 8문장)라 방향만 보여 준다",
      "LoRA 등은 원본에 없어 설명만 하고 실습하지 않았다",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 5.0, size: 17, gap: 10 });
  }

  {
    const s = d.slide("실습 문제 5개", { tag: "실습 문제" });
    d.bullets(s, [
      "① ResNet18 에서 새 머리 fc(512→10) 의 파라미터 수와, 전체 대비 비율은?",
      "② 식 (19.1): θ=2.0, ∇L=0.5 일 때 η=0.1 (머리)과 η=0.001 (몸통)로 한 걸음 뒤 θ 는?",
      "③ layer4 와 fc 만 학습할 때 학습 파라미터 수는? (코드로 확인)",
      "④ requires_grad=False 인 BatchNorm 의 running_mean 이 train 모드에서 바뀜을 보이고, eval() 로 막아라",
      "⑤ 1채널을 3채널로 복제해 conv1 에 넣는 것과, conv1 가중치의 세 채널을 합친 1채널 conv 가 같은 출력임을 보여라",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 5.0, size: 19, gap: 16 });
  }

  {
    const s = d.slide("솔루션 ① ② ③", { tag: "실습 문제 · practice_solutions.py" });
    d.code(s, [
      "head, total = 512 * 10 + 10, sum(p.numel() for p in m.parameters())",
      "# 문제 1: 머리 5,130 / 전체 11,181,642 = 0.046%      (가중치 512×10 + 편향 10)",
      "",
      "theta - 0.1 * g, theta - 0.001 * g          # 문제 2: 1.95 , 1.9995",
      "",
      "freeze(m, (\"conv1\",\"bn1\",\"layer1\",\"layer2\",\"layer3\"))",
      "n_trainable(m)                                # 문제 3: 8,398,858 (layer4 + fc)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.3, size: 14, title: "assert 통과" });
    d.explain(s, ["머리는 전체의 0.05% 뿐이다. 특징 추출이 싸고 빠른 이유", "같은 기울기여도 η 에 따라 이동량이 100배 다르다: 몸통을 조심스럽게 다루는 이유", "layer4 가 파라미터의 대부분(약 75%)을 차지한다"], { x: 0.6, y: 5.0, w: 12.1, h: 1.8, title: "해석" });
  }

  {
    const s = d.slide("솔루션 ④ ⑤", { tag: "실습 문제 · practice_solutions.py" });
    d.code(s, [
      "bn = nn.BatchNorm1d(3); [p.requires_grad_(False) for p in bn.parameters()]",
      "bn.train(); bn(torch.randn(32, 3) + 5)",
      "bn.running_mean                  # 문제 4: [0.48 0.51 0.5] — 얼렸는데도 갱신됨 (버퍼)",
      "bn.eval(); bn(torch.randn(32, 3) + 5)   # 이후 running_mean 은 그대로 (assert 통과)",
      "",
      "y3 = F.conv2d(x1.repeat(1, 3, 1, 1), w, stride=2, padding=3)",
      "y1 = F.conv2d(x1, w.sum(1, keepdim=True), stride=2, padding=3)   # 문제 5",
      "# 최대 차이 3.7e-06 (부동소수점 오차). 세 채널이 같은 값이면 필터를 미리 합쳐도 같다",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.5, size: 13, title: "assert 통과" });
    d.explain(s, ["문제 4: 파라미터(γ, β)와 통계(running_mean, var)는 별개다", "문제 5: 선형성 덕분. 입력 채널을 줄이는 방식으로 사전 학습 conv1 을 재사용할 수 있다"], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, title: "해석" });
  }
};
