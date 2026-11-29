"""Step 7. 배포용으로 내보내기: PyTorch → torch.export / ONNX,  Keras → ONNX.  실행해서 원본과 같은 답인지 확인.
필요: pip install torch onnx onnxscript onnxruntime   (Keras 부분: tensorflow tf2onnx)
실행: python step7_export.py
"""
import numpy as np
import onnxruntime as ort

x = np.random.default_rng(0).random((4, 28, 28), dtype=np.float32)


def run_onnx(path):
    sess = ort.InferenceSession(path, providers=["CPUExecutionProvider"])   # 프레임워크 없이 실행
    return sess.run(None, {sess.get_inputs()[0].name: x})[0]


try:
    import torch
    from step3_torch import Net
except ImportError:
    print("PyTorch 없음 — 건너뜀")
else:
    torch.manual_seed(0)
    m = Net().eval()
    with torch.inference_mode():
        ref = m(torch.from_numpy(x)).numpy()

    # (1) torch.export: TorchScript 를 대신하는 방식. 그래프 + 가중치를 한 파일에
    batch = torch.export.Dim("batch")                    # 배치 크기는 바뀔 수 있다고 알려 줌
    ep = torch.export.export(m, (torch.zeros(2, 28, 28),), dynamic_shapes={"x": {0: batch}})
    torch.export.save(ep, "_model.pt2")
    got = torch.export.load("_model.pt2").module()(torch.from_numpy(x)).detach().numpy()
    print(f"torch.export  최대 차이 {np.abs(got - ref).max():.1e}")
    assert np.allclose(got, ref, atol=1e-5)

    # (2) ONNX: dynamo=True 는 torch.export 기반의 새 내보내기 방식
    torch.onnx.export(m, (torch.zeros(2, 28, 28),), "_torch.onnx", dynamo=True,
                      input_names=["x"], output_names=["logits"], dynamic_shapes={"x": {0: batch}})
    got = run_onnx("_torch.onnx")
    print(f"PyTorch→ONNX  최대 차이 {np.abs(got - ref).max():.1e}   출력 {got.shape}")
    assert np.allclose(got, ref, atol=1e-5)

try:
    import tensorflow as tf
    from step4_keras import make_model
except ImportError:
    print("TensorFlow 없음 — 건너뜀")
else:
    k = make_model()
    ref = k(x).numpy()
    try:
        k.export("_keras.onnx", format="onnx", verbose=False)   # Keras 3 의 내보내기 (tf2onnx 필요)
        got = run_onnx("_keras.onnx")
        print(f"Keras→ONNX    최대 차이 {np.abs(got - ref).max():.1e}")
        assert np.allclose(got, ref, atol=1e-5)
    except (ImportError, AttributeError, TypeError, ValueError) as e:
        print("Keras→ONNX 실패(버전 조합 문제):", type(e).__name__, str(e)[:200])
    k.export("_saved_model", verbose=False)                      # SavedModel: TF Serving 이 읽는 형식
    sm = tf.saved_model.load("_saved_model")
    got = sm.serve(tf.constant(x)).numpy()
    print(f"SavedModel    최대 차이 {np.abs(got - ref).max():.1e}")
    assert np.allclose(got, ref, atol=1e-5)
