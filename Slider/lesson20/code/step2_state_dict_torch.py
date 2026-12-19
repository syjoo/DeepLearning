"""Step 2. PyTorch 가중치 저장 (원본 Listing 20.7).  state_dict = 이름 → 텐서.
  ① 저장·복원  ② 구조가 다르면 / strict=False 의 함정  ③ eval() 을 잊으면 (BatchNorm·Dropout)
  ④ torch.load 는 pickle: 파일을 여는 것만으로 코드가 실행될 수 있다 → weights_only=True, safetensors
실행: python step2_state_dict_torch.py
"""
import os, warnings
import torch, torch.nn as nn
from safetensors.torch import save_file, load_file
from torch_common import Net, data, train, acc

if __name__ == "__main__":
    xtr, ytr, xte, yte = data()
    m = train(Net(), xtr, ytr, epochs=3)
    a = acc(m, xte, yte)
    print(f"학습 후 시험 정확도 {a:.4f}   (원본이 말한 94% 는 재현되지 않았다)")

    # ① 저장 → 새 모델에 복원
    torch.save(m.state_dict(), "_w.pth")
    print("① 저장된 이름과 모양:", {k: tuple(v.shape) for k, v in m.state_dict().items()})
    m2 = Net(); m2.load_state_dict(torch.load("_w.pth", weights_only=True)); m2.eval()
    assert torch.equal(m2(xte[:500]), m(xte[:500]))
    print("   복원한 모델과 원본의 출력이 같은가: True (비트까지)")

    # ② 구조가 다를 때
    class Wide(Net):
        def __init__(self):
            super().__init__(); self.net[0] = nn.Conv2d(1, 32, 3, padding=1); self.net[3] = nn.Linear(32 * 28 * 28, 10)
    try:
        Wide().load_state_dict(torch.load("_w.pth", weights_only=True))
    except RuntimeError as e:
        print("② 모양이 다르면 오류:", str(e).splitlines()[1][:70])
    class Renamed(nn.Module):                                   # 층 이름이 다른 모델 (self.net → self.body)
        def __init__(self):
            super().__init__(); self.body = Net().net
    r = Renamed(); before = r.body[0].weight.clone()
    res = r.load_state_dict(torch.load("_w.pth", weights_only=True), strict=False)
    assert torch.equal(before, r.body[0].weight)
    print(f"   strict=False 는 이름이 안 맞아도 조용히 넘어간다: 아무것도 안 불러졌다 (missing {len(res.missing_keys)}개, unexpected {len(res.unexpected_keys)}개)")

    # ③ eval() 을 잊으면: BatchNorm 통계는 state_dict 에 들어 있지만 '모드'는 저장되지 않는다
    make_bn = lambda: nn.Sequential(nn.Flatten(), nn.Linear(784, 64), nn.BatchNorm1d(64), nn.ReLU(), nn.Dropout(0.5), nn.Linear(64, 10))
    bn = train(make_bn(), xtr[:5000], ytr[:5000], epochs=1)
    sd = bn.state_dict()
    print("③ BatchNorm 의 버퍼도 저장된다:", [k for k in sd if "running" in k or "num_batches" in k])
    bn2 = make_bn(); bn2.load_state_dict(sd)                   # 새로 만든 모델의 기본 모드는 train
    x = xte[:200]
    with torch.no_grad():
        bn2.train(); t1, t2 = bn2(x), bn2(x)
        bn2.eval(); e1, e2 = bn2(x), bn2(x)
    print(f"   train 모드: 같은 입력을 두 번 넣으면 출력이 다르다(최대차 {float((t1 - t2).abs().max()):.2f}), eval 모드: {float((e1 - e2).abs().max()):.2f}")
    assert (t1 - t2).abs().max() > 0 and torch.equal(e1, e2)

    # ④ pickle 위험: '파일을 열기만 해도' 실행되는 코드 (무해한 print 로 시연)
    class Evil:
        def __reduce__(self):
            return (print, ("   [경고] 이 줄은 torch.load 가 파일을 여는 도중 실행됐다 — 악성 파일이면 여기서 무엇이든 가능",))
    torch.save({"w": torch.zeros(1), "x": Evil()}, "_evil.pth")
    print("④ weights_only=False 로 열면:"); torch.load("_evil.pth", weights_only=False)
    try:
        torch.load("_evil.pth", weights_only=True)
    except Exception as e:
        print("   weights_only=True 로 열면 거부:", type(e).__name__)
    save_file(m.state_dict(), "_w.safetensors", metadata={"format": "pt", "note": "lesson20"})
    s = load_file("_w.safetensors"); assert all(torch.equal(s[k], v) for k, v in m.state_dict().items())
    print(f"   safetensors: 텐서와 문자열 메타데이터만 담는다 (코드 실행 불가). 복원 일치, 크기 pth {os.path.getsize('_w.pth') / 1e3:.0f} KB / safetensors {os.path.getsize('_w.safetensors') / 1e3:.0f} KB")
    torch.save(m, "_whole.pth")
    print(f"   모델 객체 통째 저장(torch.save(model)) {os.path.getsize('_whole.pth') / 1e3:.0f} KB: 클래스 정의 파일이 바뀌면 못 연다 → state_dict 를 권장")
    for f in ("_w.pth", "_w.safetensors", "_evil.pth", "_whole.pth"):
        os.remove(f)
