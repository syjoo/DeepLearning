// 2교시: 언어
const { C } = require("./lib");
const { table } = require("./helpers");

module.exports = function part2(d, pres) {
  d.section("2교시", "언어: 순서와 문맥", "단어 주머니의 한계 · 어텐션과 위치 정보 · 사전학습과 미세조정 · 검색 기반 생성(RAG) · 에이전트", "2교시 시작. 질문: '개가 사람을 문다'와 '사람이 개를 문다'를 단어 개수만 세는 모델은 구별할 수 있는가?");

  {
    const s = d.slide("텍스트의 구조: 순서와 문맥이 곧 의미", { tag: "2교시 · 개념" });
    d.card(s, { x: 0.6, y: 1.55, w: 3.9, h: 2.5, fill: C.tealL, title: "순서", tColor: C.teal, size: 15, body: "dog bites man 과 man bites dog 는 같은 단어, 반대 의미. 위치가 의미를 바꾼다." });
    d.card(s, { x: 4.7, y: 1.55, w: 3.9, h: 2.5, fill: C.orangeL, title: "먼 거리의 관계", tColor: C.orange, size: 15, body: "문장 맨 앞의 주어가 맨 뒤의 동사와 호응한다. 멀리 있는 단어를 직접 연결하는 장치가 필요하다." });
    d.card(s, { x: 8.8, y: 1.55, w: 3.9, h: 2.5, fill: C.purpleL, title: "의미", tColor: C.purple, size: 15, body: "픽셀과 달리 글자 모양에 의미가 없다. 토큰의 관계, 문법, 뜻이 중요하다 (원본 139쪽)." });
    table(s, ["Transformer 계열 (원본)", "구조", "주 용도"], [
      ["BERT, RoBERTa", "인코더", "분류, 이해"],
      ["GPT, LLaMA", "디코더", "텍스트 생성, 대화"],
      ["T5", "인코더-디코더", "요약, 번역"],
    ], { x: 0.6, y: 4.3, w: 8.0, colW: [3.0, 2.5, 2.5], fontSize: 13, rowH: 0.5 });
    d.text(s, "원본은 이들을 '사전학습 후 분류·요약·대화로 미세조정'한다고 설명한다. 이 수업에서는 이 모델들을 학습하지 않았다.", { x: 8.8, y: 4.3, w: 3.9, h: 2.0, size: 13, color: C.muted });
  }

  {
    const s = d.slide("Step 3 ①: 단어 주머니는 순서를 잃는다", { tag: "2교시 · 실습 step3_language_numpy.py" });
    d.code(s, [
      "vocab = {'dog': 0, 'bites': 1, 'man': 2}",
      "bow = lambda s: np.bincount([vocab[w] for w in s.split()], minlength=3)   # 단어 개수 벡터",
      "",
      "'dog bites man' → [1 1 1]     'man bites dog' → [1 1 1]     같은 벡터인가: True  (의미는 정반대)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.2, size: 13, title: "실행 결과" });
    d.explain(s, ["단어 주머니(bag-of-words): 단어가 몇 번 나왔는지만 센다. 순서 정보가 사라진다", "두 문장이 정확히 같은 입력이 되므로, 어떤 모델이 와도 구별할 수 없다. 입력 표현이 정보를 이미 버렸기 때문이다", "순서를 살리는 방법: 순환 모델(차례로 읽기) 또는 위치 정보를 더한 어텐션(Transformer)"], { x: 0.6, y: 3.9, w: 12.1, h: 2.9, title: "해석", size: 14 });
  }

  {
    const s = d.slide("Step 3 ②: 어텐션은 위치 정보가 없으면 순서를 모른다", { tag: "2교시 · 실습 step3_language_numpy.py" });
    d.code(s, [
      "def attention(x):                                    # 단일 헤드 자기 어텐션 (Lesson 11)",
      "    q, k, v = x @ Wq, x @ Wk, x @ Wv",
      "    return softmax(q @ k.T / np.sqrt(d)) @ v          # 각 단어가 다른 단어들을 훑어 섞는다",
      "",
      "f = lambda s: attention(tok(s) + (pos_enc(3, d) if use_pe else 0)).mean(0)    # 문장 요약 = 평균",
      "",
      "위치 정보 없음: 두 문장의 요약 벡터 최대 차이 0.000000  → 구별 못 함 (같은 벡터)",
      "위치 정보 있음: 두 문장의 요약 벡터 최대 차이 0.575658  → 순서를 구별",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 3.4, size: 12, title: "step3 ② (간추림)" });
    d.explain(s, ["어텐션 자체는 단어들을 '집합'으로 본다. 순서를 바꿔도 각 단어의 출력이 같은 순서로 바뀔 뿐이라, 평균하면 같다", "위치 인코딩(사인·코사인)을 임베딩에 더하면 같은 단어도 위치에 따라 다른 벡터가 되어 순서가 정보가 된다", "가중치는 무작위 고정값이다. 학습 없이 '구조의 성질'만 확인한 실험이다 (실습 문제 4)"], { x: 0.6, y: 5.05, w: 12.1, h: 1.8, title: "해석", size: 13 });
  }

  {
    const s = d.slide("사전학습과 미세조정, 그리고 RAG · 에이전트", { tag: "2교시 · 개념" });
    d.box(s, "① 사전학습\n엄청난 글 모음", { x: 0.6, y: 1.6, w: 2.6, h: 1.1, fill: C.tealL, size: 14, bold: true });
    d.box(s, "② 미세조정\n분류·요약·대화", { x: 3.6, y: 1.6, w: 2.6, h: 1.1, fill: C.orangeL, size: 14, bold: true });
    d.arrow(s, 3.2, 2.15, 3.6, 2.15);
    d.text(s, "원본: 대규모 말뭉치로 사전학습 후 하위 과제에 맞게 미세조정 (Lesson 19 의 전이학습과 같은 생각)", { x: 6.5, y: 1.6, w: 6.2, h: 1.1, size: 13, color: C.muted });
    d.box(s, "질문", { x: 0.6, y: 3.4, w: 1.6, h: 0.9, fill: C.purpleL, size: 15, bold: true });
    d.box(s, "검색\n(관련 문서 찾기)", { x: 2.7, y: 3.4, w: 2.4, h: 0.9, fill: C.orangeL, size: 14 });
    d.box(s, "프롬프트에\n문서를 붙임", { x: 5.6, y: 3.4, w: 2.4, h: 0.9, fill: C.tealL, size: 14 });
    d.box(s, "언어 모델\n답 생성", { x: 8.5, y: 3.4, w: 2.4, h: 0.9, fill: C.greenL, size: 14 });
    d.arrow(s, 2.2, 3.85, 2.7, 3.85); d.arrow(s, 5.1, 3.85, 5.6, 3.85); d.arrow(s, 8.0, 3.85, 8.5, 3.85);
    d.bullets(s, [
      "RAG (Retrieval-Augmented Generation): 모델이 외우지 못한 최신·사내 자료를 '검색해서 붙여 주는' 구조. 언어 모델 + 검색 부품 (원본 140쪽)",
      "에이전트: 모델이 글만 쓰는 것이 아니라 도구를 부르거나 행동한다 (원본). 이 수업에서는 개념만 다루고 구현하지 않았다",
      "고객 지원 사례(원본): 이메일에서 의도 추출, 법률 문서 요약 → 이해하고, 줄이고, 행동한다",
    ], { x: 0.6, y: 4.6, w: 12.1, h: 2.2, size: 15, gap: 8 });
  }

  {
    const s = d.slide("Step 3 ③: 단어가 겹쳐야 찾는 TF-IDF 검색", { tag: "2교시 · 실행 결과" });
    d.code(s, [
      "Q: How many days do I have to return an item?   → 문서 1 (점수 0.11) 오답   (정답은 refund/returns 문서)",
      "Q: When can I talk to the support team?         → 문서 2 (점수 0.26) 정답",
      "Q: How long does delivery take?                 → 문서 0 (점수 0.00) 오답   (정답은 shipping 문서)",
      "Q: What are the password rules?                 → 문서 1 (점수 0.08) 오답",
      "검색 정확도 1/4  (문서 5개, 질문 4개의 작은 예)",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.5, size: 12, title: "TF-IDF + 코사인 유사도 (NumPy)" });
    d.explain(s, ["TF-IDF: 단어가 문서에 많이 나올수록(TF), 여러 문서에 흔할수록 덜 중요하게(IDF) 가중해 벡터를 만든다", "질문과 문서가 '같은 단어'를 써야만 점수가 오른다. return ↔ refund, delivery ↔ shipping 은 단어가 달라 실패한다", "작은 예(질문 4개)라 숫자 자체보다 '왜 실패하나'를 보는 것이 목적이다. 정답 번호는 직접 붙였다"], { x: 0.6, y: 4.15, w: 12.1, h: 2.7, title: "해석", size: 14 });
  }

  {
    const s = d.slide("Step 3 ④: 의미를 벡터로 만드는 임베딩 모델로 검색", { tag: "2교시 · 실행 결과" });
    d.code(s, [
      "Q: How many days do I have to return an item?   → 문서 0 (유사도 0.71) 정답",
      "Q: When can I talk to the support team?         → 문서 2 (유사도 0.64) 정답",
      "Q: How long does delivery take?                 → 문서 1 (유사도 0.59) 정답",
      "Q: What are the password rules?                 → 문서 3 (유사도 0.66) 정답",
      "검색 정확도 4/4",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.5, size: 12, title: "all-MiniLM-L6-v2 (사전학습 Transformer), 문장 벡터 + 코사인 유사도" });
    d.explain(s, ["같은 문서 5개, 같은 질문 4개. 문장 벡터는 토큰 벡터의 평균(패딩 제외)을 정규화한 것이다", "단어가 달라도 뜻이 가까우면 벡터가 가깝다: 사전학습된 Transformer 가 의미를 담는다", "그래도 4개짜리 작은 시험이다. 실제 문서 수천 개에서는 틀리는 질문이 나온다. 검색이 틀리면 생성 답도 틀린다", "생성용 언어 모델은 부르지 않았다. 프롬프트를 만드는 데까지만 실행했다"], { x: 0.6, y: 4.15, w: 12.1, h: 2.7, title: "해석", size: 13 });
  }

  {
    const s = d.slide("RAG 를 쓸 때 주의할 점", { tag: "2교시 · 정리" });
    table(s, ["단계", "틀리면", "점검"], [
      [{ text: "검색", options: { bold: true } }, "엉뚱한 문서를 붙인다 → 모델이 그럴듯하게 틀린 답", "검색만 따로 평가 (질문-정답 문서 쌍으로 정확도), 상위 k 개를 모두 붙이기"],
      [{ text: "프롬프트", options: { bold: true } }, "문서와 질문의 구분이 흐려 모델이 문서 안의 지시를 따른다", "문서를 데이터로 표시, 문서 안의 명령은 따르지 않도록 지시"],
      [{ text: "생성", options: { bold: true } }, "문서에 없는 내용을 지어낸다", "근거 문서를 함께 보여 준다, '모르면 모른다고' 지시"],
    ], { x: 0.6, y: 1.5, w: 12.1, colW: [1.6, 5.2, 5.3], fontSize: 12, rowH: 0.75 });
    d.bullets(s, [
      "에이전트는 도구를 실제로 실행하므로 권한을 최소로 주고, 되돌릴 수 없는 행동은 사람이 확인한다",
      "이 슬라이드는 일반적인 주의점이며 이 수업에서 직접 실험하지 않았다 (생성 모델 호출을 하지 않았다)",
    ], { x: 0.6, y: 5.5, w: 12.1, h: 1.4, size: 15, gap: 6 });
  }

  {
    const s = d.slide("2교시 확인 질문", { tag: "2교시 · 정리" });
    d.bullets(s, [
      "① 단어 주머니가 'dog bites man' 과 'man bites dog' 를 구별하지 못하는 이유는?",
      "② 위치 인코딩이 없는 자기 어텐션의 평균 요약이 두 문장에서 같았다. 왜 그런가?",
      "③ TF-IDF 검색이 'delivery' 질문에서 shipping 문서를 못 찾은 이유와, 임베딩 검색이 찾은 이유는?",
      "④ RAG 에서 생성 모델이 잘 만들어도 최종 답이 틀릴 수 있는 이유는?",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 4.0, size: 20, gap: 18 });
    d.text(s, "답: ①개수만 세어 순서 정보를 버린다 ②어텐션은 단어를 집합처럼 다뤄 순서 바꿈이 출력의 순서 바꿈일 뿐이다 ③단어 일치 vs 의미 벡터 ④검색이 틀린 문서를 붙이면 모델이 그 문서를 믿는다", { x: 0.6, y: 5.9, w: 12.1, h: 0.8, size: 14, color: C.muted });
  }
};
