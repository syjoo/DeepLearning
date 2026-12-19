"""Step 7. NLP 에서의 전이 학습. BERT 계열 모델(여기서는 이미 받아 둔 작은 BERT: all-MiniLM-L6-v2, 22M 파라미터)을 쓴다.
  ① 머리를 새로 얹으면 '새로 초기화됨' 안내가 뜬다 (BertForSequenceClassification 과 같은 패턴)
  ② 특징 추출: 문장 임베딩 + 로지스틱 회귀 vs 처음부터(단어 주머니)  — 라벨이 적을 때의 차이
BERT-base(1.1억)로 바꾸려면 MODEL = "bert-base-uncased" (약 440MB 내려받음).
실행: python step7_text_transfer_torch.py
"""
import numpy as np
import torch
from transformers import AutoTokenizer, AutoModel, AutoModelForSequenceClassification

MODEL = "sentence-transformers/all-MiniLM-L6-v2"
POS = ["a wonderful and moving film", "I loved every minute of it", "brilliant acting and a clever script", "an absolute delight from start to finish",
       "warm, funny and beautifully made", "one of the best movies this year", "a masterpiece of quiet storytelling", "the cast is superb and the ending is perfect",
       "highly entertaining and full of heart", "I would happily watch it again", "gorgeous visuals and a gripping plot", "a touching story that stays with you"]
NEG = ["a dull and lifeless film", "I hated every minute of it", "terrible acting and a clumsy script", "an absolute bore from start to finish",
       "cold, unfunny and badly made", "one of the worst movies this year", "a mess of tired clichés", "the cast is wooden and the ending is awful",
       "painfully slow and full of nonsense", "I would never watch it again", "ugly visuals and a confusing plot", "a boring story that I forgot at once"]
TEST_POS = ["what a lovely, clever and charming movie", "great performances and a satisfying finale", "I was smiling the whole time", "a fresh and exciting adventure"]
TEST_NEG = ["what a tedious, stupid and ugly movie", "poor performances and a disappointing finale", "I was yawning the whole time", "a stale and irritating mess"]


def embed(tok, enc, texts):
    """문장 임베딩 = 토큰 벡터의 평균 (마스크 반영)."""
    b = tok(texts, padding=True, return_tensors="pt")
    with torch.no_grad():
        h = enc(**b).last_hidden_state
    m = b["attention_mask"].unsqueeze(-1)
    return ((h * m).sum(1) / m.sum(1)).numpy()


def logreg(X, y, steps=500, lr=0.5):
    w, b = np.zeros(X.shape[1]), 0.0
    for _ in range(steps):
        p = 1 / (1 + np.exp(-(X @ w + b)))
        w -= lr * X.T @ (p - y) / len(y); b -= lr * (p - y).mean()
    return lambda Z: ((Z @ w + b) > 0).astype(int)


if __name__ == "__main__":
    tok = AutoTokenizer.from_pretrained(MODEL)
    clf = AutoModelForSequenceClassification.from_pretrained(MODEL, num_labels=2)       # ① 분류 머리가 새로 만들어진다
    print("① 새 머리:", clf.classifier, "| 몸통 파라미터", sum(p.numel() for p in clf.bert.parameters()) // 10**6, "M")
    enc = AutoModel.from_pretrained(MODEL).eval()
    tr, y = POS[:6] + NEG[:6], np.array([1] * 6 + [0] * 6)                    # 학습 12문장
    te, yt = TEST_POS + TEST_NEG, np.array([1] * 4 + [0] * 4)                 # 시험 8문장 (어휘가 학습과 겹치지 않게 썼다)
    f = logreg(embed(tok, enc, tr), y); a_pre = (f(embed(tok, enc, te)) == yt).mean()
    vocab = sorted({w for s in tr for w in s.lower().split()})                # 처음부터: 단어 주머니(BoW)
    bow = lambda S: np.array([[s.lower().split().count(v) for v in vocab] for s in S], dtype=float)
    g = logreg(bow(tr), y); a_bow = (g(bow(te)) == yt).mean()
    print(f"② 문장 12개로 학습, 시험 8문장: 사전 학습 특징 + 로지스틱 {a_pre:.2f}  |  단어 주머니(처음부터) {a_bow:.2f}")
    assert a_pre >= 0.85 and a_pre > a_bow
