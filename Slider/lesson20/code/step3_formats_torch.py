"""Step 3. 배포용 형식 (원본 Listing 20.8, 20.9):  TorchScript · ONNX · torch.export.  내보낸 뒤에는 항상 원본과 '대조'한다.
  ① TorchScript trace 와 그 함정(if 문)  ② ONNX: 배치 크기가 1 로 굳는 문제와 dynamic_axes  ③ torch.export  ④ 크기 비교
실행: python step3_formats_torch.py   (pip install onnx onnxruntime 필요)
"""
import os, warnings
import numpy as np
import torch, torch.nn as nn
import onnx, onnxruntime as ort
from torch_common import Net, data, train

size = lambda p: os.path.getsize(p) / 1e3

if __name__ == "__main__":
    xtr, ytr, xte, yte = data()
    m = train(Net(), xtr, ytr, epochs=2)
    x1, x8 = xte[:1], xte[:8]
    ref8 = m(x8).detach()
    out = {}

    # ① TorchScript: trace = '예제 입력을 한 번 흘려 보내며 연산을 녹화'
    traced = torch.jit.trace(m, torch.randn(1, 1, 28, 28))      # 원본 Listing 20.8
    traced.save("_cnn.pt")
    loaded = torch.jit.load("_cnn.pt"); loaded.eval()
    d = float((loaded(x8) - ref8).abs().max())
    print(f"① TorchScript 저장·로드 후 원본과 최대 차이 {d:.1e}")
    assert d < 1e-6

    class Gate(nn.Module):                                     # 입력에 따라 길이 갈리는 모델
        def forward(self, x):
            if x.sum() > 0:
                return x * 2
            return x * -1
    pos, neg = torch.ones(3), -torch.ones(3)
    with warnings.catch_warnings(record=True) as w:
        warnings.simplefilter("always")
        tr = torch.jit.trace(Gate(), pos)                      # '양수' 예제로 녹화 → if 의 한쪽만 기록됨
    sc = torch.jit.script(Gate())                              # script = 코드를 읽어 if 까지 보존
    print(f"   if 문이 있는 모델, 입력 -1: 원본 {Gate()(neg).tolist()} | trace {tr(neg).tolist()} (틀림) | script {sc(neg).tolist()}   경고: {w[0].category.__name__}")
    assert tr(neg).tolist() != Gate()(neg).tolist() and sc(neg).tolist() == Gate()(neg).tolist() and w

    # ② ONNX: 원본 그대로 vs dynamic_axes
    torch.onnx.export(m, torch.randn(1, 1, 28, 28), "_fixed.onnx", input_names=["input"], output_names=["output"])
    torch.onnx.export(m, torch.randn(1, 1, 28, 28), "_cnn.onnx", input_names=["input"], output_names=["output"], dynamic_axes={"input": {0: "batch"}, "output": {0: "batch"}})
    onnx.checker.check_model(onnx.load("_cnn.onnx"))
    fixed, dyn = ort.InferenceSession("_fixed.onnx"), ort.InferenceSession("_cnn.onnx")
    try:
        fixed.run(None, {"input": x8.numpy()})
        raise AssertionError("배치 8 이 거부되어야 한다")
    except Exception as e:
        print("② 원본 방식 ONNX 에 배치 8 을 넣으면:", str(e).replace("\n", " ")[:90])
    got = dyn.run(None, {"input": x8.numpy()})[0]
    d = float(np.abs(got - ref8.numpy()).max())
    print(f"   dynamic_axes 로 내보내면 배치 8 통과, 원본과 최대 차이 {d:.1e}  (onnx.checker 통과, 입력 이름 {dyn.get_inputs()[0].name})")
    assert d < 1e-4

    # ③ torch.export: TorchScript 를 대신하는 새 방식 (lesson16 에서 소개)
    ep = torch.export.export(m, (torch.randn(2, 1, 28, 28),), dynamic_shapes={"x": {0: torch.export.Dim("batch")}})
    torch.export.save(ep, "_cnn.pt2")
    d = float((torch.export.load("_cnn.pt2").module()(x8) - ref8).abs().max())
    print(f"③ torch.export (.pt2) 배치 8 원본과 최대 차이 {d:.1e}")
    assert d < 1e-6

    # ④ 크기
    torch.save(m.state_dict(), "_cnn.pth")
    rows = {"state_dict (.pth)": "_cnn.pth", "TorchScript (.pt)": "_cnn.pt", "ONNX (.onnx)": "_cnn.onnx", "torch.export (.pt2)": "_cnn.pt2"}
    print("④ 파일 크기 (KB):", {k: round(size(v)) for k, v in rows.items()})
    np.save("_formats.npy", {k: size(v) for k, v in rows.items()}, allow_pickle=True)
    for f in list(rows.values()) + ["_fixed.onnx"]:
        os.remove(f)
