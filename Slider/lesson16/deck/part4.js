// 마무리: 원본 검토 · 실습 문제 · 솔루션
const { C } = require("./lib");
const { table } = require("./helpers");

module.exports = function part4(d, pres) {
  d.section("마무리", "원본 검토 · 실습 문제 · 솔루션", "원본 자료의 보완점 · 직접 풀어 보는 문제 5개 · 풀이와 코드 검증", "원본 검토 결과를 보여 주고 실습 문제를 풀게 한다. 솔루션 슬라이드는 풀이 시간이 끝난 뒤에 공개한다.");

  {
    const s = d.slide("원본 검토 (1): 코드", { tag: "원본 검토" });
    table(s, ["원본의 내용", "문제", "이 자료의 처리"], [
      ["Listing 16.2 가 테스트 데이터를 '_' 로 버림", "평가가 없어 PyTorch 예제와 비교 불가", "evaluate 추가"],
      ["Flatten(input_shape=(28, 28))", "Keras 3 에서 UserWarning", "keras.Input 사용"],
      ["torch.max(outputs.data, 1)", ".data 는 옛 방식 (동작은 함)", "argmax(1), inference_mode"],
      ["running_loss / len(train_loader)", "마지막 작은 묶음이 같은 무게 (영향은 작음)", "표본 수로 가중 평균"],
      ["'같은 모델'이라는 비교", "초기화·Adam ε 등 기본값이 다름", "차이 표와 같은 가중치 실험 추가"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [4.3, 4.3, 3.5], fontSize: 14, rowH: 0.75 });
  }

  {
    const s = d.slide("원본 검토 (2): 달라진 최신 정보", { tag: "원본 검토" });
    table(s, ["원본의 내용", "현재 (2026-11 확인)", "근거"], [
      ["PyTorch 는 TorchScript 로 내보낸다", "2.10 부터 폐기 예정 → torch.export", "PyTorch 2.10 블로그, 2.15 실행 경고"],
      ["TorchServe 로 서빙", "유지보수 중단, 저장소 보관(2025-08-07)", "TorchServe 문서·GitHub"],
      ["TensorFlow Lite", "LiteRT 로 개명, 별도 개발", "TF 2.21 발표"],
      ["두 프레임워크를 대등한 선택지로 서술", "TF 는 보안·버그 수정 중심, 새 생성형 AI 작업엔 Keras 3·JAX·PyTorch 권장", "TF 2.21 발표(2026-03-06)"],
      ["ONNX 로 서로 옮긴다", "내보내기는 유효, onnx-tf 는 보관", "onnx-tensorflow GitHub"],
      ["(언급 없음)", "Keras 3 다중 백엔드, Windows 의 TF GPU 미지원", "실행 확인"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [3.9, 5.1, 3.1], fontSize: 14, rowH: 0.7 });
  }

  {
    const s = d.slide("실습 문제 (1/2)", { tag: "실습 문제" });
    d.card(s, { x: 0.6, y: 1.5, w: 12.1, h: 1.5, fill: C.tealL, title: "문제 1. 파라미터 수", tColor: C.teal, size: 16, body: "784 → 128 → 10 모델의 은닉층을 256 으로 늘리면 파라미터는 몇 개인가? 먼저 손으로 계산하라." });
    d.card(s, { x: 0.6, y: 3.15, w: 12.1, h: 1.6, fill: C.orangeL, title: "문제 2. 가중치 옮기기", tColor: C.orange, size: 16, body: "Keras Dense 의 kernel 모양이 (4, 3) 이다. PyTorch nn.Linear 의 weight 모양과 옮기는 코드를 쓰고, 두 계산 결과가 같음을 NumPy 로 확인하라." });
    d.card(s, { x: 0.6, y: 4.9, w: 12.1, h: 1.85, fill: C.purpleL, title: "문제 3. 이중 softmax", tColor: C.purple, size: 16, body: "점수 (2, 1, 0), 정답 0.  (a) from_logits=True 일 때의 손실.\n(b) 실수로 softmax 한 값을 점수처럼 다시 넣었을 때의 손실.  왜 학습에 나쁠까?" });
  }

  {
    const s = d.slide("실습 문제 (2/2)", { tag: "실습 문제" });
    d.card(s, { x: 0.6, y: 1.5, w: 12.1, h: 2.4, fill: C.greenL, title: "문제 4. zero_grad 를 빼먹으면", tColor: C.green, size: 16, body: "손실 L = w², 처음 w = 1, 학습률 0.1, 단순 경사 하강.\n(a) 정상적으로 3번 갱신한 w 의 값들\n(b) 기울기를 지우지 않고 계속 더할 때의 값들" });
    d.card(s, { x: 0.6, y: 4.1, w: 12.1, h: 2.1, fill: C.redL, title: "문제 5. 시드의 영향 (코딩)", tColor: C.red, size: 16, body: "step2_mlp_numpy.py 를 이용해 seed 0, 1, 2 로 학습하고 테스트 정확도의 최대−최소를 구하라.\n프레임워크 비교 결과를 해석할 때 이 값이 왜 중요한가?" });
    d.text(s, "정답은 code/practice_solutions.py 의 assert 로 검증된다. 먼저 손으로 풀고 코드와 비교한다.", { x: 0.6, y: 6.35, w: 12.1, h: 0.45, size: 15, color: C.muted });
  }

  const sol = (title, lines, points) => {
    const s = d.slide(title, { tag: "솔루션" });
    const h = 0.55 + lines.length * 0.42;
    d.code(s, lines, { x: 0.6, y: 1.5, w: 12.1, h, size: 15, title: "풀이" });
    d.bullets(s, points, { x: 0.6, y: h + 1.85, w: 12.1, h: 4.9 - h, size: 18 });
  };
  sol("솔루션 1: 파라미터 수", [
    "첫 층:  784 × 256 + 256 = 200,960",
    "둘째 층: 256 × 10 + 10  =   2,570",
    "합계 = 203,530      (128일 때는 101,770)",
  ], [{ t: "은닉층을 2배로 하면 파라미터도 거의 2배", b: true }, "코드: sum(v.size for v in init(hidden=256).values()) == 203530"]);
  sol("솔루션 2: 가중치 옮기기", [
    "kernel (4, 3) = (입력 4, 출력 3)",
    "weight = kernel.T  →  (3, 4) = (출력, 입력)",
    "layer.weight.copy_(torch.from_numpy(kernel.T))",
    "assert np.allclose(x @ kernel + b, x @ weight.T + b)",
  ], [{ t: "편향은 모양이 (3,) 로 같아 그대로 옮긴다", b: true }, "옮긴 뒤에는 같은 입력으로 출력을 비교한다"]);
  sol("솔루션 3: 이중 softmax", [
    "(a) p = (0.665, 0.245, 0.090),  L = −log 0.665 = 0.4076",
    "(b) softmax(p) = (0.451, 0.296, 0.253),  L = 0.7972",
  ], [{ t: "확률은 0~1 사이라 점수 차이가 작아진다 → 다시 softmax 하면 확률이 평평해진다", b: true }, "손실이 충분히 작아질 수 없고 기울기도 약해진다 (오류 메시지는 나지 않는다)"]);
  sol("솔루션 4: zero_grad", [
    "(a) g = 2w:  w = 0.8 → 0.64 → 0.512",
    "(b) g 누적 2   → w = 0.8",
    "    g 누적 3.6 → w = 0.44",
    "    g 누적 4.48 → w = −0.008",
  ], [{ t: "누적하면 보폭이 점점 커져 최솟값을 지나친다", b: true }, "일부러 누적하는 기법(gradient accumulation)도 있지만 그때는 정해진 횟수마다 지운다"]);
  sol("솔루션 5: 시드의 영향", [
    "seed 0: 86.68%   seed 1: 87.43%   seed 2: 87.36%",
    "최대 − 최소 = 0.75%p",
  ], [{ t: "같은 코드도 이만큼 흔들린다 → 0.78%p 의 프레임워크 간 차이는 우열의 증거가 못 된다", b: true }, "비교하려면 여러 시드의 평균과 흩어짐을 함께 보고한다"]);

  {
    const s = d.slide("수고하셨습니다: 다음 단계", { tag: "CLOSING" });
    d.bullets(s, [
      { t: "오늘 배운 것: 같은 수학, 다른 추상화 수준, 그리고 내보내기와 대조", b: true },
      "복습: code/step1~8 을 순서대로 실행",
      "도전 과제: 모델을 작은 CNN 으로 바꿔 PyTorch 와 Keras 에 옮기기 (채널 순서 주의)",
      "생각해 볼 질문: 내 프로젝트의 모델은 어디에서 실행되어야 하는가?",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 4.2, size: 20 });
    d.text(s, "튜링랩 프로그래밍학원  |  TuringLab. Programming Academy", { x: 0.6, y: 6.1, w: 12.1, h: 0.5, size: 16, color: C.teal, bold: true });
  }
};
