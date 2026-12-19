"""Step 5 (PyTorch): 같은 모델을 PyTorch 로 — 재현성 설정, 표준 형식(TorchScript·ONNX) 저장, 같은 출력 확인."""
import os, numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from common import *

def seed_all(s):
    torch.manual_seed(s); np.random.seed(s)
    torch.use_deterministic_algorithms(True)                       # 비결정적 연산이 있으면 오류로 알려 준다

class Intent(nn.Module):
    def __init__(self): super().__init__(); self.fc = nn.Linear(F_DIM, K)
    def forward(self, x): return self.fc(x / x.sum(1, keepdim=True))        # 로짓 (소프트맥스는 API 쪽에서)

def train(seed, X, y, epochs=300):
    seed_all(seed); m = Intent(); opt = torch.optim.SGD(m.parameters(), lr=10.0)
    X, y = torch.tensor(X, dtype=torch.float32), torch.tensor(y)
    for _ in range(epochs):
        loss = F.cross_entropy(m(X), y); opt.zero_grad(); loss.backward(); opt.step()
    return m.eval()

Xtr, ytr, _ = make_emails(4000, 1); Xte, yte, _ = make_emails(2000, 2)
print("== ① 같은 시드 → 같은 가중치 ==")
a, b = train(0, Xtr, ytr), train(0, Xtr, ytr); c = train(1, Xtr, ytr)
same = lambda p, q: all(torch.equal(u, v) for u, v in zip(p.state_dict().values(), q.state_dict().values()))
print(f"시드 0 두 번: {same(a, b)}   시드 0 대 시드 1: {same(a, c)}"); assert same(a, b) and not same(a, c)

print("\n== ② 정확도 ==")
with torch.no_grad(): P = F.softmax(a(torch.tensor(Xte, dtype=torch.float32)), 1).numpy()
print(f"PyTorch 시험 정확도 {accuracy(P, yte):.4f}")

print("\n== ③ 표준 형식으로 저장하고 다시 불러온다 (그림 파일이 아니라 '모델 + 계산 그래프') ==")
ex = torch.tensor(Xte[:8], dtype=torch.float32)
torch.jit.trace(a, ex).save("_intent.pt")
ts = torch.jit.load("_intent.pt")                                   # 모델 클래스 정의 없이도 불러온다
torch.onnx.export(a, (ex,), "_intent.onnx", input_names=["x"], output_names=["logits"], dynamic_axes={"x": {0: "n"}}, dynamo=False)
import onnxruntime as ort
sess = ort.InferenceSession("_intent.onnx", providers=["CPUExecutionProvider"])
ref = a(ex).detach().numpy()
t_err = float(np.abs(ts(ex).detach().numpy() - ref).max())
o_err = float(np.abs(sess.run(None, {"x": Xte[:8].astype(np.float32)})[0] - ref).max())
print(f"원본 대비 최대 오차: TorchScript {t_err:.2e}   ONNX Runtime {o_err:.2e}"); assert t_err < 1e-5 and o_err < 1e-4

print("\n== ④ 가중치를 NumPy 로 옮겨 같은 답이 나오나 (서빙 환경에 PyTorch 가 없어도 된다) ==")
W = a.fc.weight.detach().numpy().T; bb = a.fc.bias.detach().numpy()
err = float(np.abs(predict_proba(W, bb, Xte) - P).max()); print(f"NumPy 재현 최대 확률 오차 {err:.2e}"); assert err < 1e-5
for f in ["_intent.pt", "_intent.onnx"]: os.remove(f)
print("→ 모델은 '파일 + 입력·출력의 약속'이다. 형식이 표준이면 학습 코드와 서빙 코드를 분리해도 같은 결과가 나온다")
