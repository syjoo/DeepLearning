// 마무리: 원본 검토 · 실습 문제 · 솔루션
const { C } = require("./lib");
const { table } = require("./helpers");

module.exports = function part4(d, pres) {
  d.section("마무리", "원본 검토 · 실습 문제 · 솔루션", "원본 자료의 보완점 · 직접 풀어 보는 문제 5개 · 풀이와 코드 검증", "원본 검토 결과를 보여 주고, 문제를 푼 뒤 솔루션으로 확인한다.");

  {
    const s = d.slide("원본 검토: 코드와 내용", { tag: "원본 검토" });
    table(s, ["원본의 내용", "문제", "이 자료의 처리"], [
      ["torch.load(\"cnn_weights.pth\")", "weights_only 미지정 → 경고 (실행 확인). pickle 이라 열 때 코드 실행 가능 (시연)", "weights_only=True, safetensors"],
      ["torch.onnx.export(...) 예제", "onnx 가 없으면 오류 (torch 2.5.1, 실행 확인)", "설치 안내 추가"],
      ["같은 export 에 배치 축 지정 없음", "배치 크기가 1 로 굳어 배치 8 을 거부 (실행 확인)", "dynamic_axes"],
      ["torch.jit.trace 를 '이식성 높음'으로만 설명", "if 문이 있으면 한쪽 길만 녹화 → 틀린 답 (실행 확인). TorchScript 는 폐기 예정 (Lesson 16 확인)", "script·torch.export, 대조 원칙"],
      ["model.save(\"my_model\") 로 SavedModel", "Keras 3 에서는 .keras 파일 (Lesson 16), export() 사용. TF 는 이번에 미실행", "Lesson 16 확인 내용 인용"],
      ["'94% 정확도'", "원본 CNN 은 3에폭 0.878, 10에폭 0.896 (재현 안 됨)", "수치는 측정값만 사용"],
      ["버전·메타데이터 권고만 있고 구현 없음", "무엇을 어떻게 적고 검증할지 없음", "modelstore.py (manifest, sha256, 롤백)"],
    ], { x: 0.6, y: 1.45, w: 12.1, colW: [3.3, 5.3, 3.5], fontSize: 11, rowH: 0.55 });
    s.addNotes("원본의 큰 방향(가중치·구조·환경을 모두 보존, 형식은 용도로 고른다, 버전과 메타데이터)은 타당하다. 코드는 위 항목을 보완해야 실제로 동작·안전하다.");
  }

  {
    const s = d.slide("이 자료의 한계", { tag: "원본 검토" });
    d.bullets(s, [
      "SavedModel, TFLite(LiteRT), TF Serving, MLflow, DVC, Triton 은 이 환경에 없거나 배포하지 않아 이번에 실행하지 않았다",
      "'94%' 는 같은 모델·3에폭, 10에폭(0.896, 별도 1회 측정)으로 재현되지 않았다. 다른 학습 설정이면 다를 수 있다",
      "재현 실험(비트 동일)은 같은 PC 의 NumPy 결과다. GPU 학습이나 다른 환경에서의 재현성은 확인하지 않았다",
      "ONNX 차이 3.8e-06, 파일 크기는 작은 CNN(12.5만 파라미터)의 값이다",
      "버전 간 정확도 차이(0.84 안팎)는 한 번 측정한 값이라 우열의 근거가 아니라 절차의 예시다",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 5.0, size: 17, gap: 10 });
  }

  {
    const s = d.slide("실습 문제 5개", { tag: "실습 문제" });
    d.bullets(s, [
      "① 원본 CNN(Net)의 파라미터 수와, float32 / float16 으로 저장할 때의 바이트 수는?",
      "② 'v1.9.0', 'v1.10.0', 'v1.2.1' 에서 최신 버전을 고르는 코드를 쓰고, 문자열 정렬이 틀리는 것을 보여라",
      "③ 파일의 1비트만 바꿨을 때 sha256 의 64자 중 몇 자가 달라지는가?",
      "④ trace 로 저장하면 틀린 답을 내는 모델을 직접 만들고, script 로 고쳐라",
      "⑤ strict=False 로 불러오되, 하나도 못 불러왔을 때 오류를 내는 함수를 만들어라",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 5.0, size: 19, gap: 16 });
  }

  {
    const s = d.slide("솔루션 ① ② ③", { tag: "실습 문제 · practice_solutions.py" });
    d.code(s, [
      "n = sum(p.numel() for p in Net().parameters())   # 16·9+16 + 12544·10+10",
      "# 문제 1: 125,610개 → float32 502,440 B, float16 251,220 B   (.pth 504 KB 는 이름 등 약간의 부가 정보 포함)",
      "",
      "sorted(names, key=lambda v: tuple(map(int, v[1:].split('.'))))",
      "# 문제 2: 문자열 정렬 → ['v1.10.0','v1.2.1','v1.9.0'] (마지막 v1.9.0 틀림) / 숫자 정렬 → 마지막 v1.10.0",
      "",
      "raw[5] ^= 1; sha256_file(p)                      # 문제 3: 64자 중 57자가 다르다",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.5, size: 12, title: "assert 통과" });
    d.explain(s, ["파라미터 × 바이트 수 = 순수한 가중치 크기. 파일 크기와의 차이는 이름·형식 정보", "버전은 점으로 쪼개 숫자 튜플로 비교한다", "해시는 한 비트만 달라도 거의 전부 달라지므로(눈사태 효과) 변조 감지에 쓸 수 있다"], { x: 0.6, y: 5.15, w: 12.1, h: 1.7, title: "해석" });
  }

  {
    const s = d.slide("솔루션 ④ ⑤", { tag: "실습 문제 · practice_solutions.py" });
    d.code(s, [
      "class Clip(nn.Module):",
      "    def forward(self, x):",
      "        if x.mean() > 0: return x",
      "        return torch.zeros_like(x)",
      "tr = torch.jit.trace(Clip(), torch.ones(4), check_trace=False);  sc = torch.jit.script(Clip())",
      "# 문제 4 (입력 -1): 원본 [0,0,0,0] | trace [-1,-1,-1,-1] 틀림 | script [0,0,0,0]",
      "",
      "r = model.load_state_dict(sd, strict=False)",
      "if r.missing_keys or r.unexpected_keys: raise KeyError(...)    # 문제 5: 이름이 다르면 오류",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.7, size: 12, title: "assert 통과" });
    d.explain(s, ["trace 는 예제 입력(양수)으로 간 길만 녹화한다. 평균이 음수여도 '그대로 반환'하는 길로 간다", "strict=False 의 반환값(missing_keys, unexpected_keys)을 검사하면 조용한 실패를 막을 수 있다"], { x: 0.6, y: 5.35, w: 12.1, h: 1.5, title: "해석" });
  }
};
