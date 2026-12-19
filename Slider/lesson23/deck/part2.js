// 2교시: 검증과 감시, 인터페이스
const { C } = require("./lib");
const { table } = require("./helpers");

module.exports = function part2(d, pres) {
  d.section("2교시", "검증, 감시, 그리고 인터페이스", "정확도를 넘어서 · 드리프트 · 경보 · API 계약 · 실패 대비 · 모델 교체", "2교시 시작. 질문: 모델을 배포한 지 석 달 뒤, 정확도 숫자를 언제 어떻게 알게 되는가? 정답 라벨은 누가 달아 주는가?");

  {
    const s = d.slide("정확도 하나로는 부족하다", { tag: "2교시 · 개념" });
    table(s, ["신호", "무엇을 보나", "정답 라벨", "언제 알게 되나"], [
      [{ text: "정확도", options: { bold: true } }, "맞힌 비율", "필요 (사람이 단다)", "늦다 (라벨이 올 때까지)"],
      [{ text: "커버리지", options: { bold: true } }, "확신도가 기준 이상이라 자동 답변한 비율", "불필요", "즉시"],
      [{ text: "입력 변화", options: { bold: true } }, "처음 보는 단어(OOV)의 비율", "불필요", "즉시"],
      [{ text: "PSI", options: { bold: true } }, "확신도 분포가 기준 주간과 얼마나 달라졌나", "불필요", "즉시"],
    ], { x: 0.6, y: 1.5, w: 12.1, colW: [1.8, 5.4, 2.6, 2.3], fontSize: 13, rowH: 0.5 });
    d.bullets(s, [
      "원본: 평가는 단일 시점의 정확도가 아니라 시간에 따른 일관성과 드리프트, 안정성, 견고성, 확신도까지 본다 (원본 145~147쪽)",
      "현실의 문제: 정답 라벨은 사람이 달아야 하므로 정확도는 가장 늦게 알려 주는 신호다",
      "그래서 라벨 없이 볼 수 있는 신호를 함께 감시한다. 이것이 Step 2 의 질문이다",
      "PSI(Population Stability Index): 두 분포의 차이를 한 숫자로. 관례로 0.1 미만 안정, 0.25 이상 큰 변화로 읽는다 (원본에는 없는 보충)",
    ], { x: 0.6, y: 4.7, w: 12.1, h: 2.2, size: 14, gap: 6 });
  }

  {
    const s = d.slide("Step 2 ①: PSI 와 감시 반복문", { tag: "2교시 · 실습 step2_monitor_numpy.py" });
    d.code(s, [
      "def psi(base, new, edges):                       # 구간별 비율 차이의 합",
      "    p = np.histogram(base, edges)[0] / len(base) + 1e-4     # 기준 주간 비율",
      "    q = np.histogram(new,  edges)[0] / len(new)  + 1e-4     # 이번 주의 비율",
      "    return ((q - p) * np.log(q / p)).sum()",
      "",
      "for w, o in enumerate([0, 0, .05, .15, .3, .5], 1):          # 주마다 새 단어 비율이 늘어난다",
      "    X, y, _ = make_emails(800, 100 + w, oov_rate=o)",
      "    P = predict_proba(W, b, X);  conf = P.max(1)",
      "    acc = accuracy(P, y);  cov = (conf >= 0.7).mean()       # 자동 답변율",
      "    oov = X[:, OOV].sum() / X.sum();  p = psi(conf_base, conf, edges)",
    ], { x: 0.6, y: 1.45, w: 8.8, h: 4.0, size: 12, title: "주간 감시" });
    d.explain(s, ["기준 주간(드리프트 전)의 확신도를 10 등분한 구간(edges)을 만든다", "PSI 는 같은 구간에서 이번 주 비율이 기준과 얼마나 다른지 합한다", "정확도는 정답이 필요하고, 나머지 셋은 입력과 모델 출력만으로 계산한다"], { x: 9.6, y: 1.45, w: 3.1, h: 4.0 });
    d.text(s, "경보 규칙(예): OOV율 > 0.05, PSI > 0.25, 커버리지가 기준 주간의 80 % 미만, 정확도 < 0.95. 기준값은 실험 설정이므로 서비스마다 다시 정한다.", { x: 0.6, y: 5.75, w: 12.1, h: 1.0, size: 15, color: C.muted });
  }

  {
    const s = d.slide("Step 2 ②: 실행 결과 — 조용히 무너지는 모델", { tag: "2교시 · 결과" });
    table(s, ["주", "정확도", "커버리지", "OOV율", "PSI", "울린 경보"], [
      ["1", "0.988", "0.853", "0.000", "0.03", "-"],
      ["2", "0.975", "0.846", "0.000", "0.01", "-"],
      ["3", "0.976", "0.784", "0.024", "0.04", "-"],
      [{ text: "4", options: { bold: true } }, "0.973", "0.726", "0.082", "0.23", { text: "입력(OOV)", options: { bold: true, color: C.orange } }],
      ["5", "0.936", "0.566", "0.142", "0.73", "OOV, PSI, 커버리지, 정확도"],
      ["6", "0.844", "0.360", "0.246", "2.03", "OOV, PSI, 커버리지, 정확도"],
    ], { x: 0.6, y: 1.5, w: 12.1, colW: [0.8, 1.5, 1.6, 1.5, 1.4, 5.3], fontSize: 13, rowH: 0.42 });
    d.bullets(s, [
      "4주차: 정확도는 0.973 으로 멀쩡한데 커버리지는 이미 0.85 → 0.73 으로 줄었다. 입력 신호(OOV율)가 한 주 먼저 울렸다",
      "5주차부터 PSI·커버리지·정확도가 함께 울린다. 정확도는 6주차에 0.844 까지 내려간다",
      "정확도에 의존했다면 4주 동안 무엇이 바뀌었는지 모른 채 5주차에야 알았을 것이다 (그것도 라벨이 제때 왔을 때만)",
      "합성 데이터의 한 시나리오다. 경보 기준과 먼저 울리는 신호는 서비스마다 다르다",
    ], { x: 0.6, y: 5.0, w: 12.1, h: 1.9, size: 14, gap: 5 });
  }

  {
    const s = d.slide("실패를 전제로 설계한다", { tag: "2교시 · 개념" });
    d.card(s, { x: 0.6, y: 1.55, w: 3.9, h: 2.7, fill: C.orangeL, title: "경보", tColor: C.orange, size: 15, body: "감시는 선택이 아니다. 신호마다 기준을 정하고, 누가 어떻게 알림을 받는지까지 정한다. 알림이 너무 잦으면 모두 무시하게 된다." });
    d.card(s, { x: 4.7, y: 1.55, w: 3.9, h: 2.7, fill: C.tealL, title: "재시도", tColor: C.teal, size: 15, body: "일시적 오류(네트워크, 과부하)는 다시 시도한다. 횟수와 간격에 상한을 둔다. 무한 재시도는 장애를 키운다." });
    d.card(s, { x: 8.8, y: 1.55, w: 3.9, h: 2.7, fill: C.purpleL, title: "대체 경로 (fallback)", tColor: C.purple, size: 15, body: "모델이 모르거나 고장나면 사람에게 넘기거나 단순한 규칙으로 답한다. 서비스가 멈추는 것보다 낫다." });
    d.bullets(s, [
      "원본의 선언: 무언가는 반드시 망가진다고 가정하라. 경보, 재시도, 대체 전략을 만들어라 (원본 147쪽)",
      "가장 값싼 안전장치: '확신도가 낮으면 자동 답변하지 않는다'. 커버리지를 줄이는 대신 자동 답변의 정확도를 높인다 (실습 문제 4)",
    ], { x: 0.6, y: 4.6, w: 12.1, h: 2.2, size: 16, gap: 10 });
  }

  {
    const s = d.slide("인터페이스는 약속이다", { tag: "2교시 · 개념" });
    d.code(s, [
      "# 요청",
      "{ 'words': [3, 7, 7, 40] }",
      "",
      "# 응답 (어떤 경우에도 이 모양)",
      "{ 'status': 'ok' | 'abstain' | 'fallback' | 'error',",
      "  'intent': '환불',  'confidence': 0.904,",
      "  'reason': '근거 단어: 환불_공식3, 환불_공식7',",
      "  'model': 'v1' }                            # 어느 버전이 답했는지",
    ], { x: 0.6, y: 1.45, w: 7.0, h: 3.4, size: 13, title: "계약(schema)" });
    d.explain(s, ["호출하는 쪽은 응답 모양만 믿는다. 모델이 바뀌어도 모양은 바뀌지 않는다", "예측, 확신도, 짧은 근거를 함께 준다 (원본 144쪽의 세 가지)", "모르면 'abstain', 모델이 죽으면 'fallback', 입력이 틀리면 'error' 로 같은 모양으로 답한다", "응답에 모델 버전을 넣어, 나중에 어떤 모델이 그렇게 답했는지 추적한다"], { x: 7.8, y: 1.45, w: 4.9, h: 3.4 });
    d.bullets(s, [
      "빠르고(응답 시간), 안정적이고(오류 시 약속된 응답), 투명해야(근거) 한다 (원본 144쪽)",
      "Lesson 21 에서 FastAPI 로 실제 서버를 만들었다. 오늘은 서버 없이 '약속'만 함수 하나로 확인한다",
    ], { x: 0.6, y: 5.1, w: 12.1, h: 1.7, size: 15, gap: 8 });
  }

  {
    const s = d.slide("Step 3 ①: api() — 검사하고, 모르면 넘기고, 죽어도 답한다", { tag: "2교시 · 실습 step3_api_numpy.py" });
    d.code(s, [
      "def api(model, request, thr=0.7):",
      "    words = request.get('words') if isinstance(request, dict) else None",
      "    if not isinstance(words, list) or not words or not all(isinstance(w, int) and 0 <= w <= OOV for w in words):",
      "        return {'status': 'error', ...}                       # 경계에서 입력을 검사한다",
      "    x = np.bincount(words, minlength=F_DIM)[None, :].astype(float)",
      "    try:  p = model.predict_proba(x)[0]",
      "    except Exception as e:                                    # 모델이 죽어도 약속한 모양으로",
      "        return {'status': 'fallback', 'intent': '사람 검토', ...}",
      "    k = int(p.argmax());  conf = float(p[k])",
      "    if conf < thr:  return {'status': 'abstain', ...}         # 모르면 모른다고 한다",
      "    return {'status': 'ok', 'intent': INTENTS[k], 'confidence': conf, 'reason': 근거 단어, 'model': model.name}",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.5, size: 12, title: "api()" });
    d.bullets(s, [
      "근거 단어(explain): 단어 개수 × 그 의도의 가중치가 큰 순서. 선형 모델이라서 이렇게 읽을 수 있다 (딥러닝 모델의 설명은 Lesson 15 처럼 근사다)",
      "api() 는 model 의 두 메서드(predict_proba, explain)만 안다. 모델의 내부나 종류는 모른다",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, size: 15, gap: 8 });
  }

  {
    const s = d.slide("Step 3 ②: 실행 결과", { tag: "2교시 · 결과" });
    d.code(s, [
      "정상      {'status': 'ok', 'intent': '환불', 'confidence': 0.808, 'reason': '근거 단어: 환불_공식3, ...', 'model': 'v1'}",
      "모름      {'status': 'abstain', 'intent': '사람 검토', 'confidence': 0.261, ...}   # 모르는 단어만 6개",
      "잘못된 입력  {} / {'words': []} / {'words': ['a']} / {'words': [9999]} / None   →  모두 status 'error'",
      "고장      {'status': 'fallback', 'intent': '사람 검토', 'confidence': 0.0, 'reason': '모델 오류: RuntimeError', ...}",
      "교체      v1 제품문의 0.904   →   v2 제품문의 0.953     # API 코드는 그대로, 응답 키 집합 동일(assert)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.9, size: 12, title: "출력" });
    d.bullets(s, [
      "다섯 경우 모두 같은 키를 가진 응답이 나온다. 호출하는 쪽은 예외를 따로 처리하지 않아도 된다",
      "'abstain' 은 실패가 아니라 기능이다. 모르는 단어만 온 이메일에 억지로 답하지 않고 사람에게 넘긴다",
      "한계: 이것은 함수 수준의 확인이다. 실제 서비스는 시간 제한, 동시 요청, 인증, 로깅이 더 필요하다 (Lesson 21)",
    ], { x: 0.6, y: 4.6, w: 12.1, h: 2.2, size: 16, gap: 9 });
  }

  {
    const s = d.slide("모듈을 나눈다: API 는 모델을 모른다", { tag: "2교시 · 개념" });
    d.box(s, "학습 코드\n(데이터 · 설정 · 학습)", { x: 0.6, y: 1.8, w: 3.4, h: 1.3, fill: C.tealL, size: 16, bold: true, line: C.teal });
    d.box(s, "모델 파일 + 계약\n(표준 형식 · 버전 · 입출력)", { x: 4.9, y: 1.8, w: 3.5, h: 1.3, fill: C.orangeL, size: 16, bold: true, line: C.orange });
    d.box(s, "서빙 코드\n(API · 검사 · 대체 경로)", { x: 9.3, y: 1.8, w: 3.4, h: 1.3, fill: C.purpleL, size: 16, bold: true, line: C.purple });
    d.arrow(s, 4.0, 2.45, 4.9, 2.45, C.muted); d.arrow(s, 8.4, 2.45, 9.3, 2.45, C.muted);
    d.bullets(s, [
      "원본: API 는 밑의 모델이 바뀌어도 상관하지 않아야 하고, 학습 논리는 서빙 논리와 분리해야 한다 (원본 145쪽)",
      "경계에 있는 것은 '파일 + 입력·출력의 약속'이다. 이 약속만 지키면 학습 쪽은 모델을 마음대로 바꿀 수 있다",
      "Step 5 에서 PyTorch 모델을 표준 형식으로 저장해 이 경계를 실제로 넘어 본다",
    ], { x: 0.6, y: 3.6, w: 12.1, h: 3.2, size: 17, gap: 12 });
  }

  {
    const s = d.slide("2교시 확인 질문", { tag: "2교시 · 정리" });
    d.bullets(s, [
      "① 정확도가 가장 늦게 알려 주는 신호인 이유는? 라벨 없이 볼 수 있는 신호 둘을 들어라",
      "② PSI 가 0 에 가깝다는 것은 무엇을, 크다는 것은 무엇을 뜻하는가? (PSI 가 작으면 모델이 맞다는 뜻인가?)",
      "③ 확신도 기준(thr)을 올리면 커버리지와 자동 답변의 정확도는 각각 어떻게 되는가?",
      "④ API 응답에 'model' 버전을 넣는 이유는?",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 4.8, size: 20, gap: 18 });
    d.text(s, "답은 해설집에 있다. 휴식 10분.", { x: 0.6, y: 6.2, w: 12.1, h: 0.5, size: 15, color: C.muted });
  }
};
