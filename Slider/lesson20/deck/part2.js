// 2교시: pickle 의 위험 · 내보내기 형식
const { C } = require("./lib");
const { table } = require("./helpers");

module.exports = function part2(d, pres) {
  d.section("2교시", "안전하게 저장하고, 내보내기", "pickle 의 위험 · safetensors · TorchScript · ONNX · torch.export · 형식 고르기", "2교시 시작. 모델 파일을 인터넷에서 받아 열었더니 내 컴퓨터가 감염된다면?");

  {
    const s = d.slide("torch.load 는 파일을 '여는 순간' 코드를 실행할 수 있다", { tag: "2교시 · 보안 · step2 ④" });
    d.code(s, [
      "class Evil:",
      "    def __reduce__(self):                          # pickle 이 복원할 때 호출하는 규칙",
      "        return (print, (\"...파일을 여는 도중 실행됐다...\",))   # 여기에 무엇이든 넣을 수 있다 (시연은 print)",
      "torch.save({\"w\": torch.zeros(1), \"x\": Evil()}, \"_evil.pth\")",
      "torch.load(\"_evil.pth\", weights_only=False)      # → [경고] 이 줄은 torch.load 가 파일을 여는 도중 실행됐다",
      "torch.load(\"_evil.pth\", weights_only=True)       # → UnpicklingError (거부)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.5, size: 13, title: "실행 결과로 확인 (무해한 print 로 시연)" });
    table(s, ["방법", "코드 실행?", "비고"], [
      ["torch.load(weights_only=False) / pickle", { text: "가능", options: { color: C.red, bold: true } }, "출처를 모르는 파일은 열지 않는다. torch 2.5.1 은 이 기본값을 경고로 알린다"],
      ["torch.load(weights_only=True)", "거부", "텐서·기본 자료형만 허용. 가중치 불러오기의 기본으로"],
      ["safetensors / np.load(allow_pickle=False)", "불가능", "텐서(배열)와 문자열 메타데이터만 담는다"],
    ], { x: 0.6, y: 4.15, w: 12.1, colW: [4.4, 1.9, 5.8], fontSize: 13, rowH: 0.6 });
    s.addNotes("원본 Listing 20.7 의 torch.load(\"cnn_weights.pth\") 는 weights_only 를 쓰지 않아 위 경고가 난다(실행으로 확인). 이 수업의 시연은 무해한 print 만 쓴다. 모델 허브에서 받은 파일이 곧 코드일 수 있다는 점이 핵심.");
  }

  {
    const s = d.slide("원본이 소개하는 세 형식", { tag: "2교시 · 개관" });
    table(s, ["형식", "프레임워크", "용도 (원본)", "이 자료의 보충"], [
      ["TorchScript", "PyTorch", "C++·모바일에서 파이썬 없이 실행", "Lesson 16 검토에서 폐기 예정으로 확인. 새 코드는 torch.export 권장"],
      ["SavedModel", "TensorFlow", "TF Serving · TFLite · 클라우드", "Keras 3 에서는 model.export(), model.save() 는 .keras 파일 (Lesson 16 step4, 7)"],
      ["ONNX", "여러 프레임워크", "프레임워크 간 이동, ONNX Runtime·Triton", "내보내기 설정(dynamic_axes)과 대조가 필수 (아래 Step 3)"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [1.9, 1.9, 3.7, 4.6], fontSize: 13, rowH: 0.75 });
    d.card(s, { x: 0.6, y: 5.3, w: 12.1, h: 1.5, fill: C.tealL, title: "형식은 '모양'이 아니라 '누가 읽을 것인가'로 고른다", tColor: C.teal, size: 15, body: "PyTorch 안에서 계속 학습·재개: state_dict.  파이썬 없는 서버·기기: torch.export / ONNX.  다른 프레임워크·언어: ONNX.  TensorFlow 서빙: SavedModel." });
    s.addNotes("TensorFlow 는 이 환경에 없어 이번에 실행하지 않았다. Lesson 16 은 TF 2.21 / Keras 3.15.1 에서 SavedModel 0.0 차이로 확인했다고 기록한다.");
  }

  {
    const s = d.slide("TorchScript: trace 는 '녹화', script 는 '번역'", { tag: "2교시 · 실습 step3_formats_torch.py ①" });
    d.code(s, [
      "traced = torch.jit.trace(model, x)    # 예제를 흘려 녹화",
      "traced.save(\"cnn.pt\"); torch.jit.load(\"cnn.pt\")",
      "class Gate(nn.Module):      # 입력에 따라 길이 갈린다",
      "    def forward(self, x):",
      "        if x.sum() > 0: return x * 2",
      "        return x * -1",
    ], { x: 0.6, y: 1.45, w: 6.7, h: 2.7, size: 12, title: "step3 (간추림)" });
    d.code(s, [
      "원본 CNN 저장·로드 후 최대 차이 0.0e+00",
      "",
      "입력 -1 일 때:",
      "  원본  [1.0, 1.0, 1.0]",
      "  trace [-2.0, -2.0, -2.0]  틀림",
      "  script [1.0, 1.0, 1.0]",
      "  경고: TracerWarning",
    ], { x: 7.5, y: 1.45, w: 5.2, h: 2.7, size: 12, title: "실행 결과" });
    d.explain(s, ["양수 예제로 trace 하면 'x.sum() > 0' 가 참인 길만 녹화된다. 음수가 들어와도 같은 길로 간다", "오류가 아니라 경고(TracerWarning)만 나온다. 틀린 답이 조용히 나올 수 있다", "if·반복이 입력에 달린 모델은 script 를 쓰거나, 다양한 입력으로 출력을 대조한다 (실습 문제 4)", "원본의 CNN 은 분기가 없어 trace 로 충분하다"], { x: 0.6, y: 4.35, w: 12.1, h: 2.5, title: "읽는 법" });
    s.addNotes("TorchScript 는 Lesson 16 의 검토에서 PyTorch 2.10 에서 폐기 예정이라는 출처를 확인했다. 그래도 기존 코드가 많아 원리를 알아 둔다.");
  }

  {
    const s = d.slide("ONNX: 원본 그대로 내보내면 배치 크기가 1 로 굳는다", { tag: "2교시 · 실습 step3_formats_torch.py ②" });
    d.code(s, [
      "# 원본 Listing 20.9",
      "torch.onnx.export(model, dummy_input, \"cnn.onnx\", input_names=[\"input\"], output_names=[\"output\"])",
      "# 수정",
      "torch.onnx.export(model, dummy_input, \"cnn.onnx\", input_names=[\"input\"], output_names=[\"output\"],",
      "                  dynamic_axes={\"input\": {0: \"batch\"}, \"output\": {0: \"batch\"}})",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.0, size: 13, title: "원본과 수정" });
    d.code(s, [
      "원본 방식 ONNX 에 배치 8: [ONNXRuntimeError] INVALID_ARGUMENT: Got invalid dimensions for input: input ... Got: 8 Expected: 1",
      "dynamic_axes 로 내보내면 배치 8 통과, 원본과 최대 차이 3.8e-06 (onnx.checker 통과)",
    ], { x: 0.6, y: 3.65, w: 12.1, h: 1.4, size: 12, title: "실행 결과 (onnxruntime)" });
    d.explain(s, ["더미 입력의 모양(1,1,28,28)이 그대로 고정된다. 이름 'batch' 를 붙인 축만 바뀔 수 있다", "최대 차이 3.8e-06 은 부동소수점 계산 순서 차이다. '0 이어야 한다'가 아니라 '작아야 한다'로 판단", "torch 2.5.1 에서는 onnx 패키지가 없으면 내보내기부터 오류가 난다 (pip install onnx)"], { x: 0.6, y: 5.25, w: 12.1, h: 1.6, title: "읽는 법" });
  }

  {
    const s = d.slide("torch.export 와 파일 크기, 그리고 '대조' 원칙", { tag: "2교시 · 실습 step3_formats_torch.py ③ ④" });
    d.code(s, [
      "ep = torch.export.export(m, (torch.randn(2,1,28,28),), dynamic_shapes={\"x\": {0: torch.export.Dim(\"batch\")}})",
      "torch.export.save(ep, \"_cnn.pt2\")",
      "torch.export.load(\"_cnn.pt2\").module()(x8)     # 배치 8: 원본과 최대 차이 0.0e+00",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.6, size: 13, title: "torch.export (TorchScript 를 대신하는 새 방식)" });
    table(s, ["형식", "크기 (KB)", "원본과 최대 차이"], [
      ["state_dict (.pth)", "504", "0 (비트 동일)"],
      ["TorchScript (.pt)", "512", "0.0"],
      ["ONNX (.onnx)", "503", "3.8e-06"],
      ["torch.export (.pt2)", "521", "0.0"],
    ], { x: 0.6, y: 3.25, w: 6.6, colW: [3.0, 1.6, 2.0], fontSize: 14, rowH: 0.5 });
    d.card(s, { x: 7.5, y: 3.25, w: 5.2, h: 2.6, fill: C.orangeL, title: "내보낸 뒤에는 항상 대조", tColor: C.orange, size: 14, body: "같은 입력을 원본과 내보낸 모델에 넣어 최대 차이를 본다. 배치 크기를 바꿔서도 해 본다. 크기는 이 작은 모델에서 형식과 무관하게 비슷하다 (가중치가 대부분)." });
    s.addNotes("크기는 이 CNN(12.5만 파라미터, 약 0.5MB)의 값이다. 큰 모델에서는 형식별 오버헤드 비중이 더 작다.");
  }

  {
    const s = d.slide("형식 고르기", { tag: "2교시 · 정리" });
    table(s, ["하고 싶은 일", "추천", "주의"], [
      ["학습을 이어서 하기, 가중치 공유", "state_dict + weights_only=True 또는 safetensors", "구조 코드·전처리는 따로 기록"],
      ["파이썬 없이 서버·기기에서 실행 (PyTorch)", "torch.export (TorchScript 는 기존 코드용)", "분기가 있으면 대조 필수"],
      ["다른 프레임워크·언어·런타임", "ONNX (dynamic_axes) + onnxruntime", "지원 안 되는 연산이 있을 수 있다. 되돌려 학습하는 용도는 아니다"],
      ["TensorFlow 서빙", "SavedModel (Keras 3: model.export)", "이번 수업에서는 새로 실행하지 않음"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [4.3, 4.3, 3.5], fontSize: 13, rowH: 0.75 });
    d.text(s, "어떤 형식이든 '내보냄 → 불러옴 → 같은 입력 비교' 한 줄 검사가 마지막 단계다.", { x: 0.6, y: 6.3, w: 12.1, h: 0.5, size: 16, bold: true, color: C.teal });
  }

  {
    const s = d.slide("2교시 확인 질문", { tag: "2교시 · 정리" });
    d.bullets(s, [
      "torch.load 가 위험한 이유와, 그 대신 쓰는 두 가지 방법은?",
      "trace 로 저장한 모델이 틀린 답을 내는 경우는? 어떻게 막는가?",
      "원본 방식 ONNX 가 배치 8 을 거부한 이유와 해결책은?",
      "내보낸 모델이 '맞다'는 것은 어떻게 확인하는가? 왜 차이가 0 이 아닐 수 있는가?",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 3.6, size: 20, gap: 14 });
    d.box(s, "10분 휴식", { x: 0.6, y: 5.5, w: 12.1, h: 0.9, fill: C.tealL, size: 22, bold: true });
    s.addNotes("답: pickle 이 복원 중 코드를 실행. weights_only=True, safetensors. 입력에 따라 갈리는 분기, script 사용 또는 다양한 입력 대조. 입력 모양이 (1,…)로 고정, dynamic_axes. 같은 입력 비교 후 최대 차이, 부동소수점 연산 순서가 달라서.");
  }
};
