"""실습 문제 5개 솔루션. 실행: python practice_solutions.py"""
import os, tempfile
import torch, torch.nn as nn
from torch_common import Net
from modelstore import sha256_file, _ver

# 문제 1. Net(원본 CNN)의 파라미터 수와 float32 / float16 저장 크기(바이트)
m = Net()
n = sum(p.numel() for p in m.parameters())
print(f"문제 1: 파라미터 {n:,}개 → float32 {n * 4:,} B, float16 {n * 2:,} B")
assert n == 16 * 9 + 16 + 12544 * 10 + 10 == 125_610

# 문제 2. 버전 이름을 최신순으로: 문자열 정렬은 왜 틀리는가
names = ["v1.9.0", "v1.10.0", "v1.2.1"]
print("문제 2: 문자열 정렬", sorted(names), "→ 마지막이 v1.9.0 (틀림) / 숫자 정렬", sorted(names, key=_ver))
assert sorted(names)[-1] == "v1.9.0" and sorted(names, key=_ver)[-1] == "v1.10.0"

# 문제 3. 파일을 1바이트 바꾸면 sha256 이 얼마나 달라지는가
with tempfile.TemporaryDirectory() as d:
    p = os.path.join(d, "w.bin"); open(p, "wb").write(bytes(range(256)) * 100)
    a = sha256_file(p); raw = bytearray(open(p, "rb").read()); raw[5] ^= 1; open(p, "wb").write(bytes(raw)); b = sha256_file(p)
diff = sum(x != y for x, y in zip(a, b))
print(f"문제 3: 해시 64자 중 {diff}자가 다르다 (한 비트만 바꿨는데 거의 전부 바뀐다)")
assert a != b and diff > 40

# 문제 4. trace 가 틀리는 모델을 하나 더 만들고 script 로 고쳐라
class Clip(nn.Module):
    def forward(self, x):
        if x.mean() > 0:
            return x
        return torch.zeros_like(x)
tr, sc = torch.jit.trace(Clip(), torch.ones(4), check_trace=False), torch.jit.script(Clip())
neg = -torch.ones(4)
print("문제 4: 원본", Clip()(neg).tolist(), "| trace", tr(neg).tolist(), "| script", sc(neg).tolist())
assert tr(neg).tolist() != Clip()(neg).tolist() and sc(neg).tolist() == Clip()(neg).tolist()

# 문제 5. strict=False 를 쓰되 '조용히 넘어가지 않게' 만들기
def load_checked(model, sd):
    r = model.load_state_dict(sd, strict=False)
    if r.missing_keys or r.unexpected_keys:
        raise KeyError(f"불러오지 못한 키 {r.missing_keys[:2]}…, 남는 키 {r.unexpected_keys[:2]}…")
    return model
load_checked(Net(), Net().state_dict())                               # 같으면 통과
class Renamed(nn.Module):
    def __init__(self):
        super().__init__(); self.body = Net().net
try:
    load_checked(Renamed(), Net().state_dict())
except KeyError as e:
    print("문제 5:", e)
else:
    raise AssertionError("이름이 다르면 오류여야 한다")
