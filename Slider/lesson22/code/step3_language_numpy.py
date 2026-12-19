"""Step 3 (언어, NumPy): 텍스트는 '순서와 문맥'이 의미다.
  ① 단어 주머니(bag-of-words)는 순서를 잃는다  ② 어텐션은 위치 정보가 없으면 순서를 모른다 (positional encoding)
  ③ RAG 의 뼈대: 검색(TF-IDF) → 찾은 글을 프롬프트에 붙이기  (언어 모델 호출은 하지 않는다)
"""
import numpy as np

print("== ① 단어 주머니는 순서를 잃는다 ==")
vocab = {w: i for i, w in enumerate(["dog", "bites", "man"])}
bow = lambda s: np.bincount([vocab[w] for w in s.split()], minlength=len(vocab))
a, b = "dog bites man", "man bites dog"
print(f"'{a}' → {bow(a)}   '{b}' → {bow(b)}   같은 벡터인가: {np.array_equal(bow(a), bow(b))}  (의미는 정반대)")

print("\n== ② 어텐션과 위치 정보 (단일 헤드, 무작위 고정 가중치) ==")
rng = np.random.default_rng(0)
d = 16
E = rng.normal(0, 1, (len(vocab), d))                                   # 단어 임베딩
Wq, Wk, Wv = (rng.normal(0, 1 / np.sqrt(d), (d, d)) for _ in range(3))


def softmax(s):
    e = np.exp(s - s.max(-1, keepdims=True)); return e / e.sum(-1, keepdims=True)


def attention(x):
    q, k, v = x @ Wq, x @ Wk, x @ Wv
    return softmax(q @ k.T / np.sqrt(d)) @ v                            # 각 단어가 다른 단어들을 훑어 섞는다


def pos_enc(n, d):
    pos, i = np.arange(n)[:, None], np.arange(d)[None, :]
    ang = pos / 10000 ** (2 * (i // 2) / d)
    return np.where(i % 2 == 0, np.sin(ang), np.cos(ang))


tok = lambda s: E[[vocab[w] for w in s.split()]]
for use_pe in (False, True):
    f = lambda s: attention(tok(s) + (pos_enc(3, d) if use_pe else 0)).mean(0)      # 문장 전체를 평균으로 요약
    diff = np.abs(f(a) - f(b)).max()
    print(f"위치 정보 {'있음' if use_pe else '없음'}: 두 문장의 요약 벡터 최대 차이 {diff:.6f}  → {'순서를 구별' if diff > 1e-6 else '구별 못 함 (같은 벡터)'}")

print("\n== ③ RAG 의 뼈대: 검색 → 프롬프트 ==")
docs = ["The refund policy allows returns within 30 days of purchase with a receipt.",
        "Shipping takes 3 to 5 business days inside the country.",
        "Our support team is available on weekdays from 9am to 6pm.",
        "Passwords must be at least 12 characters and include a number.",
        "Premium members get free shipping on all orders."]
qs = [("How many days do I have to return an item?", 0), ("When can I talk to the support team?", 2),
      ("How long does delivery take?", 1), ("What are the password rules?", 3)]
tokz = lambda s: [w.strip(".,?").lower() for w in s.split()]
words = sorted({w for t in docs + [q for q, _ in qs] for w in tokz(t)})
idx = {w: i for i, w in enumerate(words)}
tf = lambda s: np.bincount([idx[w] for w in tokz(s)], minlength=len(words)).astype(float)
df = np.sum([tf(t) > 0 for t in docs], axis=0)
idf = np.log((1 + len(docs)) / (1 + df)) + 1
vec = lambda s: (tf(s) * idf) / (np.linalg.norm(tf(s) * idf) + 1e-9)
D = np.stack([vec(t) for t in docs])
hit = 0
for q, gold in qs:
    s = D @ vec(q)
    top = int(s.argmax()); hit += top == gold
    print(f"Q: {q:<45} → 문서 {top} (점수 {s[top]:.2f}) {'정답' if top == gold else '오답'}")
print(f"검색 정확도 {hit}/{len(qs)} (직접 붙인 정답 번호와 비교. 문서 5개, 질문 4개의 작은 예)")
print("→ 단어가 겹쳐야만 찾는다: return↔refund, delivery↔shipping 처럼 말이 다르면 실패. 그래서 '의미'를 벡터로 만드는 임베딩 모델을 쓴다")

print("\n== ④ 임베딩 모델로 검색 (all-MiniLM-L6-v2, 처음 한 번 내려받는다. transformers 필요) ==")
best = None
try:
    import torch
    from transformers import AutoTokenizer, AutoModel
    name = "sentence-transformers/all-MiniLM-L6-v2"
    tk, lm = AutoTokenizer.from_pretrained(name), AutoModel.from_pretrained(name).eval()

    def emb(ts):
        b = tk(ts, padding=True, truncation=True, return_tensors="pt")
        with torch.no_grad():
            h = lm(**b).last_hidden_state
        m = b["attention_mask"].unsqueeze(-1)
        return torch.nn.functional.normalize((h * m).sum(1) / m.sum(1), dim=1).numpy()          # 문장 벡터 = 토큰 벡터의 평균(패딩 제외)
    De, hit = emb(docs), 0
    for q, gold in qs:
        s = De @ emb([q])[0]
        top = int(s.argmax()); hit += top == gold
        print(f"Q: {q:<45} → 문서 {top} (유사도 {s[top]:.2f}) {'정답' if top == gold else '오답'}")
    print(f"검색 정확도 {hit}/{len(qs)}")
    best = int((De @ emb([qs[0][0]])[0]).argmax())
except Exception as e:
    print("건너뜀:", type(e).__name__)
ctx = docs[best if best is not None else int((D @ vec(qs[0][0])).argmax())]
print("\n언어 모델에 줄 프롬프트(예):\n---\nAnswer using only the context.\nContext: " + ctx + "\nQuestion: " + qs[0][0] + "\n---")
print("(여기서 생성용 언어 모델을 부르면 RAG 가 된다. 이 수업에서는 생성 모델 호출을 하지 않았다)")
