// 표지 · 로드맵 · 1교시: 모델에서 시스템으로, 재현성과 버전
const path = require("path");
const { C, FONT, IMG } = require("./lib");
const { table } = require("./helpers");

module.exports = function part1(d, pres) {
  {
    const s = pres.addSlide(); d.n += 1; s.background = { color: C.paper };
    s.addText("Lesson 23", { x: 0.9, y: 1.3, w: 11, h: 0.7, fontFace: FONT, fontSize: 28, bold: true, color: C.teal, margin: 0 });
    s.addText("Roadmap for the Industrial DL Engineer", { x: 0.9, y: 2.0, w: 11.8, h: 1.0, fontFace: FONT, fontSize: 42, bold: true, color: C.ink, margin: 0 });
    s.addText("모델에서 시스템으로: 재현 · 감시 · 인터페이스 · 책임", { x: 0.9, y: 3.1, w: 11.5, h: 0.6, fontFace: FONT, fontSize: 24, color: C.teal, bold: true, margin: 0 });
    s.addText("실험 기록 · 버전 · 드리프트(PSI) · 커버리지 · API 계약 · 집단별 평가 · 표준 저장 형식 · DL 엔지니어링 선언", { x: 0.9, y: 3.8, w: 11.8, h: 0.5, fontFace: FONT, fontSize: 18, color: C.muted, margin: 0 });
    ["재현과 버전", "감시와 인터페이스", "책임과 선언"].forEach((t, i) => d.box(s, t, { x: 0.9 + i * 3.0, y: 4.8, w: 2.8, h: 0.7, fill: [C.tealL, C.orangeL, C.greenL][i], size: 18, bold: true }));
    s.addText("튜링랩 프로그래밍학원\nTuringLab. Programming Academy", { x: 0.9, y: 5.9, w: 6, h: 0.7, fontFace: FONT, fontSize: 14, color: C.ink, margin: 0 });
    s.addImage({ path: path.join(IMG, "logo.png"), x: 9.5, y: 6.0, w: 3.0, h: 3.0 * 118 / 756 });
    s.addNotes("마지막 레슨이다. 새 모델이 아니라 마음가짐과 습관을 다룬다. 다만 말로만 하지 않고, 작은 이메일 의도 분류 시스템 하나를 두고 '재현, 감시, 인터페이스, 집단별 평가, 표준 저장'을 직접 해 본다. 실험은 합성 데이터이고 수치는 강의자 PC 에서 측정했다.");
  }

  {
    const s = d.slide("오늘의 로드맵: 3교시 (50분 수업 + 10분 휴식) × 3", { tag: "OVERVIEW" });
    table(s, ["교시", "주제", "직접 해보는 것"], [
      [{ text: "1교시", options: { bold: true } }, "모델에서 시스템으로 · 세 구성요소 · 사례 설계 · 재현성과 버전 관리", "Step 1 (NumPy)"],
      [{ text: "2교시", options: { bold: true } }, "정확도를 넘어서는 검증 · 드리프트 감시와 경보 · API 계약과 실패 대비", "Step 2, 3 (NumPy)"],
      [{ text: "3교시", options: { bold: true } }, "윤리와 책임 · 집단별 평가 · 표준 저장 형식 · 선언 · 앞으로의 길", "Step 4 (NumPy), Step 5 (PyTorch)"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [1.3, 7.2, 3.6], fontSize: 16, rowH: 0.75 });
    d.bullets(s, [
      { t: "목표 ① 모델 파일 하나가 아니라 '학습 · 검증과 감시 · 인터페이스'가 한 묶음이어야 함을 설명할 수 있다", b: true },
      "목표 ② 실험을 다시 돌려 같은 결과를 얻고, 데이터·설정·모델에 지문(해시)을 남길 수 있다",
      "목표 ③ 정답 라벨 없이도 볼 수 있는 감시 신호와, 평균 뒤에 숨은 집단 격차를 직접 측정할 수 있다",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, size: 17, gap: 5 });
  }

  {
    const s = d.slide("준비물", { tag: "OVERVIEW" });
    d.code(s, [
      "pip install numpy torch onnx onnxruntime",
      "cd lesson23/code",
      "python step1_repro_numpy.py        # Step 1~4: NumPy 만",
      "python step2_monitor_numpy.py",
      "python step3_api_numpy.py",
      "python step4_fairness_numpy.py",
      "python step5_torch_serialize.py    # Step 5: PyTorch (CPU 로 충분)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.5, size: 13, title: "터미널" });
    d.explain(s, ["이메일은 코드로 만든 합성 데이터다 (common.py). 정답 규칙을 알고 있어 '무엇이 어떻게 무너지는지'를 검증할 수 있지만, 실제 서비스의 결과를 보장하지는 않는다", "분류기는 NumPy 소프트맥스 회귀 하나다. 이 수업의 주제는 모델이 아니라 모델을 둘러싼 시스템이다", "MLflow, Docker, 클라우드 배포는 이번에 실행하지 않았다. 개념과 핵심 동작만 직접 구현해 본다 (Lesson 21 에서 서비스 배포를 다뤘다)"], { x: 0.6, y: 4.2, w: 12.1, h: 2.6, title: "알아 둘 것" });
  }

  d.section("1교시", "모델에서 시스템으로", "세 구성요소 · 사례 설계 · 재현성 · 모든 것의 버전", "1교시 시작. 질문: 정확도 98 % 모델 파일을 받았다. 이것을 내일부터 회사 서비스에 써도 되는가? 무엇을 더 알고 싶은가?");

  {
    const s = d.slide("모델 하나가 아니라 시스템이다", { tag: "1교시 · 동기" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 2.6, fill: C.redL, title: "'가중치 파일'이 답이라는 생각", tColor: C.red, size: 15, body: "정확도 98 % 의 .pt 파일을 받았다. 그러나 어떤 데이터·설정으로 만들었는지, 다시 만들 수 있는지, 지금도 맞는지, 누가 어떻게 호출하는지 모른다." });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 2.6, fill: C.greenL, title: "'시스템'이라는 생각", tColor: C.green, size: 15, body: "학습 → 검증 → 배포 → 감시 → 갱신의 전체 흐름이 제품이다. 배포되고, 감시되고, 갱신되고, 시간이 지나도 신뢰할 수 있는 모델이 좋은 모델이다 (원본 143쪽)." });
    d.box(s, "정확도는 시작일 뿐이다: 배포 · 감시 · 갱신 · 신뢰", { x: 0.6, y: 4.5, w: 12.1, h: 0.9, fill: C.tealL, size: 22, bold: true });
    d.text(s, "이 수업의 방식: 이메일 의도 분류라는 작은 시스템을 만들고, 시간이 지나 말투가 바뀌거나 특정 집단에서 틀릴 때 무엇이 먼저 알려 주는지 숫자로 확인한다.", { x: 0.6, y: 5.7, w: 12.1, h: 1.0, size: 16, color: C.muted });
  }

  {
    const s = d.slide("세 구성요소: 학습 · 검증과 감시 · 인터페이스", { tag: "1교시 · 개념" });
    d.box(s, "① 학습\n데이터 파이프라인 · 설정 · 구조 · 재현성", { x: 0.6, y: 1.6, w: 3.7, h: 1.3, fill: C.tealL, size: 15, bold: true, line: C.teal });
    d.box(s, "② 검증과 감시\n새 데이터에서 아직 맞는가? 성능이 흘러가는가?", { x: 4.8, y: 1.6, w: 3.7, h: 1.3, fill: C.orangeL, size: 15, bold: true, line: C.orange });
    d.box(s, "③ 인터페이스\nREST API · 스트리밍. 빠르고 안정적이고 투명하게", { x: 9.0, y: 1.6, w: 3.7, h: 1.3, fill: C.purpleL, size: 15, bold: true, line: C.purple });
    d.arrow(s, 4.3, 2.25, 4.8, 2.25, C.muted); d.arrow(s, 8.5, 2.25, 9.0, 2.25, C.muted);
    d.box(s, "버전 기록 · 감사 가능 (세 부분이 서로 맞고, 추적된다)", { x: 0.6, y: 3.15, w: 12.1, h: 0.6, fill: C.gray, size: 16, bold: true });
    d.bullets(s, [
      "학습: 몇 달 뒤에도 같은 실험을 같은 결과로 반복할 수 있어야 한다 (원본 144쪽)",
      "검증과 감시: 감시 없이는 한때 좋았던 모델이 조용히 해로워질 수 있다",
      "인터페이스: 다른 시스템이 호출하는 약속이다. 모델이 바뀌어도 약속은 지켜야 한다",
      "이 수업의 대응: 학습 = Step 1, 5 / 검증·감시 = Step 2, 4 / 인터페이스 = Step 3",
    ], { x: 0.6, y: 4.0, w: 12.1, h: 2.8, size: 16, gap: 8 });
  }

  {
    const s = d.slide("사례: 고객 이메일의 의도 분류", { tag: "1교시 · 사례" });
    d.card(s, { x: 0.6, y: 1.5, w: 3.9, h: 3.1, fill: C.tealL, title: "학습 모듈", tColor: C.teal, size: 14, body: "모든 실험을 기록한다\n· 데이터 버전\n· 하이퍼파라미터\n· 최종 지표" });
    d.card(s, { x: 4.7, y: 1.5, w: 3.9, h: 3.1, fill: C.orangeL, title: "검증 묶음", tColor: C.orange, size: 14, body: "매주 새 문의로 시험한다\n· 정확도 하락 경보\n· 커버리지(자동 답변 비율) 하락 경보" });
    d.card(s, { x: 8.8, y: 1.5, w: 3.9, h: 3.1, fill: C.purpleL, title: "API", tColor: C.purple, size: 14, body: "응답에 담는 것\n· 예측\n· 확신도\n· 짧은 근거 문장" });
    d.bullets(s, [
      "원본은 MLflow 또는 Git 기반 메타데이터로 모든 변화를 기록하고 되돌릴 수 있게 하라고 말한다 (원본 144~145쪽)",
      "이 수업은 MLflow 대신 같은 일을 하는 핵심 코드를 직접 구현한다 (Step 1)",
    ], { x: 0.6, y: 4.9, w: 12.1, h: 1.9, size: 16, gap: 8 });
  }

  {
    const s = d.slide("우리의 미니 시스템: 데이터와 세 가지 사건", { tag: "1교시 · 사례 (common.py)" });
    table(s, ["요소", "내용"], [
      [{ text: "의도 4개", options: { bold: true } }, "환불 · 배송 · 계정 · 제품문의. 이메일 = 단어 8~14 개의 번호 목록 (어휘 112 개 + '모르는 단어' 칸 1 개)"],
      [{ text: "분류기", options: { bold: true } }, "단어 비율 → 소프트맥스 회귀 (NumPy). 출력 = 의도별 확률, 최댓값 = 확신도"],
      [{ text: "사건 ① 말투 변화", options: { bold: true } }, "주마다 의도 단어가 '처음 보는 단어'로 바뀌는 비율이 늘어난다 → 드리프트 (Step 2)"],
      [{ text: "사건 ② 소수 집단", options: { bold: true } }, "전체의 10 % 가 구어체 작성자. 구어체 어휘를 많이 쓴다 → 집단 격차 (Step 4)"],
      [{ text: "사건 ③ 고장", options: { bold: true } }, "잘못된 입력, 모델 오류, 모델 교체 → 인터페이스의 방어 (Step 3)"],
    ], { x: 0.6, y: 1.5, w: 12.1, colW: [2.6, 9.5], fontSize: 13, rowH: 0.62 });
    d.text(s, "합성 데이터이므로 정답 규칙을 알고 있다. 무엇이 어떻게 무너지는지 확인하는 데는 좋지만 실제 서비스의 수치를 대표하지는 않는다.", { x: 0.6, y: 6.3, w: 12.1, h: 0.6, size: 14, color: C.muted });
  }

  {
    const s = d.slide("Step 1 ①: 설정·데이터·가중치에 지문을 남긴다", { tag: "1교시 · 실습 step1_repro_numpy.py" });
    d.code(s, [
      "def sha(*items):                         # 지문: 한 글자만 달라도 다르다",
      "    h = hashlib.sha256()",
      "    for a in items:",
      "        h.update(a.tobytes() if isinstance(a, np.ndarray) else str(a).encode())",
      "    return h.hexdigest()[:12]",
      "",
      "rec = {'config': cfg, 'config_hash': sha(json.dumps(cfg, sort_keys=True)),",
      "       'data_hash': sha(X, y), 'weights_hash': sha(W, b), 'val_acc': acc}",
      "open('runs/log.jsonl','a').write(json.dumps(rec)+'\\n')  # 한 줄=한 실험",
    ], { x: 0.6, y: 1.45, w: 8.2, h: 3.4, size: 12, title: "train_and_log()" });
    d.explain(s, ["해시는 내용의 '지문'이다. 같은 내용이면 같은 값, 조금이라도 다르면 전혀 다른 값", "설정은 키 순서가 달라도 같은 설정이 되도록 정렬(sort_keys)해서 지문을 만든다", "한 줄에 설정·데이터·가중치·결과를 함께 적어 나중에 '무엇이 이 결과를 냈나'를 거꾸로 찾는다"], { x: 9.0, y: 1.45, w: 3.7, h: 3.4 });
    d.bullets(s, [
      "MLflow 같은 도구의 핵심은 이 한 줄 기록이다. 도구는 이것을 검색·비교·시각화해 준다 (MLflow 는 실행하지 않았다)",
      "큰 데이터는 파일 전체의 해시, 또는 버전 관리 도구(DVC 등)의 식별자를 대신 적는다",
    ], { x: 0.6, y: 5.1, w: 12.1, h: 1.7, size: 15, gap: 8 });
  }

  {
    const s = d.slide("Step 1 ②: 실행 결과 — 같은 설정은 같은 모델", { tag: "1교시 · 결과" });
    table(s, ["실험", "설정 해시", "데이터 해시", "가중치 해시", "검증 정확도"], [
      ["run-A", "ee78908bfe50", "2d179198f183", "f84c694adce6", "0.9865"],
      ["run-A-again (같은 설정)", "ee78908bfe50", "2d179198f183", "f84c694adce6", "0.9865"],
      ["run-B (초기화 시드만 변경)", "3dd051c8efe3", "2d179198f183", "257ff3b4333f", "0.9865"],
    ], { x: 0.6, y: 1.5, w: 12.1, colW: [3.6, 2.2, 2.2, 2.2, 1.9], fontSize: 13, rowH: 0.5 });
    d.bullets(s, [
      "같은 설정을 두 번 돌리면 가중치 해시가 일치한다: 같은 컴퓨터·같은 라이브러리 버전에서는 비트 단위로 재현된다",
      "시드만 바꾸면 정확도는 같아도(0.9865) 가중치는 다르다. 정확도만 기록했다면 두 모델이 다른 모델인지 알 수 없다",
      "데이터의 한 칸을 고치면 데이터 해시가 완전히 달라진다 (2d17… → d721…): '어떤 데이터로 학습했는가'를 확인한다",
      "한계: 다른 컴퓨터, GPU, 라이브러리 버전에서도 같은 출력이 나온다는 보장은 없다. 그래서 환경(라이브러리 버전)도 함께 기록한다",
    ], { x: 0.6, y: 4.2, w: 12.1, h: 2.7, size: 15, gap: 7 });
  }

  {
    const s = d.slide("모든 것의 버전을 남긴다", { tag: "1교시 · 개념" });
    table(s, ["대상", "남길 것", "방법의 예", "이 수업"], [
      [{ text: "코드", options: { bold: true } }, "커밋 번호", "Git", "(저장소)"],
      [{ text: "데이터", options: { bold: true } }, "내용의 지문, 수집 기간", "해시, 데이터 버전 도구", "data_hash"],
      [{ text: "설정", options: { bold: true } }, "하이퍼파라미터, 시드", "설정 파일 + 해시", "config_hash"],
      [{ text: "모델", options: { bold: true } }, "가중치 지문, 저장 형식", "표준 형식 + 해시", "weights_hash, Step 5"],
      [{ text: "지표", options: { bold: true } }, "검증 결과, 집단별 결과", "실험 기록, 모델 카드", "val_acc, Step 4"],
      [{ text: "환경", options: { bold: true } }, "라이브러리·하드웨어", "requirements, 컨테이너", "(Lesson 21)"],
    ], { x: 0.6, y: 1.5, w: 12.1, colW: [1.6, 3.9, 3.6, 3.0], fontSize: 14, rowH: 0.58 });
    d.box(s, "오늘의 지름길이 내일의 원인 모를 버그가 된다 (원본 선언 3)", { x: 0.6, y: 5.8, w: 12.1, h: 0.8, fill: C.tealL, size: 20, bold: true });
  }

  {
    const s = d.slide("1교시 확인 질문", { tag: "1교시 · 정리" });
    d.bullets(s, [
      "① 시스템의 세 구성요소를 말하고, 각각이 없으면 어떤 일이 생기는지 한 문장씩 써 보라",
      "② 같은 설정으로 두 번 돌렸는데 가중치 해시가 다르다면 어떤 원인을 의심하는가?",
      "③ 정확도가 같은 두 모델을 구별하려면 무엇을 기록해야 하는가?",
      "④ 데이터 해시는 무엇을 알려 주고, 무엇은 알려 주지 못하는가?",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 4.8, size: 20, gap: 18 });
    d.text(s, "답은 해설집에 있다. 휴식 10분.", { x: 0.6, y: 6.2, w: 12.1, h: 0.5, size: 15, color: C.muted });
  }
};
