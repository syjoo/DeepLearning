// 3교시: 버전 관리
const { C } = require("./lib");
const { table } = require("./helpers");

module.exports = function part3(d, pres) {
  d.section("3교시", "버전 관리: 재현하고, 비교하고, 되돌리기", "버전 이름 · manifest · 해시 · 재현 · 비교 · 롤백 · 도구", "3교시 시작. 6개월 뒤 팀원이 묻는다: 이 모델은 어떻게 만들었어요? 지금 서비스 중인 것은 어느 버전이에요?");

  {
    const s = d.slide("버전 이름과 폴더 구조", { tag: "3교시 · 규칙" });
    d.code(s, [
      "store/fashion-mlp/",
      "    v1.0.0/  weights.npz   manifest.json",
      "    v1.1.0/  weights.npz   manifest.json",
      "    v1.10.0/ weights.npz   manifest.json",
      "    production.json   # 서비스 중인 버전을 가리킨다",
    ], { x: 0.6, y: 1.45, w: 7.0, h: 2.4, size: 13, title: "modelstore.py 가 만드는 구조" });
    d.card(s, { x: 7.8, y: 1.45, w: 4.9, h: 2.4, fill: C.tealL, title: "번호 규칙 (원본: model_v2.1.onnx)", tColor: C.teal, size: 13, body: "주.부.수 (예: 1.2.0).\n구조가 바뀌면 주, 성능·설정이 바뀌면 부, 사소한 수정은 수." });
    d.code(s, [
      "문자열 정렬: ['v1.10.0', 'v1.2.1', 'v1.9.0']  → 마지막이 v1.9.0 (틀림)",
      "숫자 정렬   : ['v1.2.1', 'v1.9.0', 'v1.10.0'] → 마지막이 v1.10.0",
    ], { x: 0.6, y: 4.05, w: 12.1, h: 1.3, size: 13, title: "'latest' 를 고를 때의 함정 (실습 문제 2)" });
    d.text(s, "같은 버전 번호로 덮어쓰지 않는다. 고치려면 새 번호를 붙인다. 번호가 곧 '이 파일은 이 내용이다'라는 약속이기 때문이다.", { x: 0.6, y: 5.6, w: 12.1, h: 0.9, size: 16, bold: true, color: C.teal });
  }

  {
    const s = d.slide("manifest.json: 모델의 설명서", { tag: "3교시 · 설명서" });
    table(s, ["항목", "예", "왜 필요한가"], [
      ["created, git_commit", "2026-12-19T14:36:15+00:00, 688ab20", "언제·어떤 코드로 만들었나"],
      ["hyper", "epochs 4, seed 0, hidden 128, Adam(lr=1e-3)", "다시 학습해 재현"],
      ["metrics", "test_acc 0.8422", "버전 비교, 승격 판단"],
      ["arch · preprocess · classes", "[784,128,10], x/255 (B,28,28), 10개 이름", "구조·전처리 불일치 방지"],
      ["python · numpy · platform", "3.11 / 2.4 / win32", "환경 기록"],
      ["files", "weights.npz: sha256 …", "파일이 바뀌었는지 검증"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [3.3, 5.0, 3.8], fontSize: 13, rowH: 0.5 });
    d.text(s, "원본이 말한 네 가지(학습 날짜, 변경 요약, 주요 하이퍼파라미터, 최종 시험 성능)에 구조·전처리·환경·해시를 더했다. 성능은 '시험 데이터'로 한 번만 재서 적는다.", { x: 0.6, y: 6.2, w: 12.1, h: 0.7, size: 14, color: C.ink });
    s.addNotes("manifest 는 사람이 읽는 JSON. 날짜는 UTC 로 기록해 시간대 혼동을 피한다. git_commit 은 저장소가 아니면 null.");
  }

  {
    const s = d.slide("Step 4: 저장 · 덮어쓰기 거부 · 검증 · 변조 감지", { tag: "3교시 · 실습 step4_versioning_numpy.py" });
    d.code(s, [
      "save_version(ROOT, NAME, \"1.0.0\", params, hyper, metrics, arch)   # 폴더 + weights.npz + manifest.json",
      "save_version(ROOT, NAME, \"1.0.0\", ...)                            # 같은 번호 → FileExistsError",
      "params, manifest = load_version(ROOT, NAME)                       # 가장 높은 번호, sha256 검증 후 np.load(allow_pickle=False)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.6, size: 12, title: "modelstore.py 사용" });
    d.code(s, [
      "② 덮어쓰기 거부: _store\\fashion-mlp\\v1.0.0 는 이미 있다. 같은 버전을 덮어쓰지 않는다 …",
      "③ 검증 후 불러오기 성공, 가중치 동일",
      "④ 변조 감지: weights.npz 의 해시가 다르다: 기록 7ce6d3ba20a2… / 실제 98894bd2cb40… (…)",
      "⑤ 버전 순서: ['1.2.0', '1.9.0', '1.10.0']",
    ], { x: 0.6, y: 3.15, w: 12.1, h: 1.75, size: 12, title: "실행 결과 (파일 가운데의 1비트만 뒤집었다)" });
    d.explain(s, ["쓸 때: 임시 파일에 쓰고 os.replace 로 교체 → 끊겨도 반쪽 파일이 안 남는다", "읽을 때: 해시가 다르면 불러오지 않고 오류", "pickle 을 안 쓰는 npz 라 열어도 코드가 실행되지 않는다"], { x: 0.6, y: 5.0, w: 12.1, h: 1.85, title: "읽는 법" });
  }

  {
    const s = d.slide("Step 5: manifest 만 보고 다시 만들 수 있나?", { tag: "3교시 · 실습 step5_reproduce_compare_numpy.py" });
    d.code(s, [
      "p, man = load_version(ROOT, NAME, \"1.1.0\");  h = man[\"hyper\"]",
      "again = init(seed=h[\"seed\"], hidden=h[\"hidden\"])",
      "fit(again, xtr[:h[\"n_train\"]], ytr[:h[\"n_train\"]], epochs=h[\"epochs\"], seed=h[\"seed\"], batch=h[\"batch\"])",
      "all(np.array_equal(p[k], again[k]) for k in p)       # → True",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.9, size: 12, title: "기록된 하이퍼파라미터로 다시 학습" });
    d.code(s, [
      "① 다시 학습한 v1.1.0 의 가중치가 저장본과 비트까지 같은가: True",
      "② 시드만 다르면 가중치가 다르다: 최대 차이 0.485",
    ], { x: 0.6, y: 3.55, w: 12.1, h: 1.2, size: 13, title: "실행 결과" });
    d.card(s, { x: 0.6, y: 4.95, w: 12.1, h: 1.85, fill: C.orangeL, title: "재현의 조건", tColor: C.orange, size: 14, body: "같은 코드·데이터·시드·설정·환경. 이번에는 같은 PC 의 NumPy 라 비트까지 같았다. GPU·다른 라이브러리 버전에서는 작은 차이가 생길 수 있으므로, 성능이 '비슷한가'로 확인하는 경우도 많다." });
    s.addNotes("재현성은 하드웨어와 라이브러리 버전에 따라 달라진다. 이 결과를 GPU 학습으로 일반화하지 않는다.");
  }

  {
    const s = d.slide("비교 · 승격(promote) · 롤백", { tag: "3교시 · 실습 step5" });
    table(s, ["버전", "에폭", "은닉", "시드", "시험 정확도", "만든 날짜 (UTC)"], [
      ["v1.0.0", "2", "128", "0", "0.8257", "2026-12-19T14:36:15"],
      [{ text: "v1.1.0", options: { bold: true, color: C.teal } }, "4", "128", "0", { text: "0.8422", options: { bold: true, color: C.teal } }, "2026-12-19T14:36:17"],
      ["v1.2.0", "4", "64", "1", "0.8388", "2026-12-19T14:36:18"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [1.5, 1.2, 1.2, 1.2, 2.4, 4.6], fontSize: 15, rowH: 0.55 });
    d.code(s, [
      "④ production → v1.1.0               (시험 정확도가 가장 높은 버전을 가리킨다)",
      "   문제 발생 → 롤백: production → v1.0.0   (파일 한 줄만 바뀌고 모델 파일은 그대로)",
    ], { x: 0.6, y: 3.7, w: 12.1, h: 1.3, size: 13, title: "production.json 한 줄로 전환" });
    d.bullets(s, [
      "'지금 서비스 중인 것'은 파일을 복사하지 않고 포인터(production.json)로 가리킨다 → 되돌리기가 즉시 가능",
      "시험 정확도 차이(0.8422 대 0.8388)는 작아서, 실제로는 검증 데이터·반복 측정으로 확인한다. 여기서는 절차를 보이는 예",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, size: 15, gap: 6 });
  }

  {
    const s = d.slide("도구: Git · DVC · MLflow (원본 130~131쪽)", { tag: "3교시 · 도구" });
    table(s, ["도구", "맡는 일", "이 수업에서는"], [
      ["Git", "코드·설정 파일의 변경 이력", "manifest 의 git_commit 으로 연결. 큰 가중치 파일을 넣기에는 부적합"],
      ["DVC", "큰 데이터·모델 파일을 Git 처럼 버전 관리 (파일은 외부 저장소, Git 에는 작은 참조만)", "설명만. 설치·실행하지 않았다"],
      ["MLflow", "실험 기록(하이퍼파라미터·지표)과 모델 등록(Model Registry)", "설명만. 설치·실행하지 않았다"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [1.8, 5.5, 4.8], fontSize: 13, rowH: 0.8 });
    d.card(s, { x: 0.6, y: 5.45, w: 12.1, h: 1.35, fill: C.tealL, title: "도구가 하는 일 = 오늘 손으로 만든 것", tColor: C.teal, size: 15, body: "버전 폴더, manifest, 해시, 포인터. 도구는 이를 자동화하고 팀이 함께 쓰게 해 준다. 원리를 알면 어떤 도구든 고를 수 있다." });
    s.addNotes("DVC 와 MLflow 는 이 PC 에 설치되어 있지 않아 실행해 보지 않았다. 설명은 일반적인 역할 소개이며 세부 사용법은 각 공식 문서를 따른다.");
  }

  {
    const s = d.slide("모델 저장 체크리스트", { tag: "3교시 · 정리" });
    d.bullets(s, [
      { t: "가중치는 state_dict / npz / safetensors 로, 열 때는 weights_only=True (출처 불명 파일은 열지 않는다)", b: true },
      "구조·전처리·클래스 이름·환경을 manifest 에 적는다",
      "저장 직후 불러와서 같은 입력의 출력을 비교한다. 내보낸 모델은 배치 크기를 바꿔서도 비교한다",
      "버전 번호는 숫자로 정렬하고, 같은 번호를 덮어쓰지 않는다",
      "파일 해시를 기록하고 불러올 때 검증한다",
      "서비스 중인 버전은 포인터로 가리켜 롤백을 쉽게 한다",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 4.9, size: 19, gap: 12 });
  }
};
