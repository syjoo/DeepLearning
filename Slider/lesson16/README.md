# Lesson 16. TensorFlow vs. PyTorch

| 파일 | 설명 |
|---|---|
| `Lesson16_lecture.pptx` / `.pdf` | 강의 슬라이드 54장 |
| `Lesson16_해설집.md` | 해설집 + 3시간 시간표 + 실습 풀이 + 원본 검토 |
| `code/data.py` | Fashion-MNIST 를 NumPy 배열로 읽기(처음 한 번 내려받기) |
| `code/step1_graph_numpy.py` | 즉시 실행 vs 그래프 (NumPy) |
| `code/step2_mlp_numpy.py` | NumPy 분류기: 순전파·역전파·Adam |
| `code/step3_torch.py` | PyTorch 분류기 (`--cpu` 옵션) |
| `code/step4_keras.py` | Keras/TensorFlow 분류기 |
| `code/step5_keras_custom_loop.py` | `GradientTape`, `tf.function` |
| `code/step6_same_weights.py` | 같은 가중치 → 같은 답 |
| `code/step7_export.py` | `torch.export`, ONNX, SavedModel |
| `code/step8_keras_backend.py` | Keras 3 + PyTorch 백엔드 |
| `code/practice_solutions.py` | 실습 문제 5개 솔루션 |
| `code/make_images.py` | 슬라이드 그림 (step2~4, practice_solutions 실행 후) |
| `deck/` | 슬라이드 생성 소스. `npm ci` 후 `node build.js` |

## 실행 환경

PyTorch 와 TensorFlow 는 가상환경을 나눠 설치한다.

```
# PyTorch 환경 (step1~3, 6~8)
pip install numpy matplotlib torch torchvision keras onnx onnxscript onnxruntime
# TensorFlow 환경 (step4~7)
pip install tensorflow tf2onnx onnx onnxruntime
```

확인 버전: Python 3.11, PyTorch 2.15 (CPU; GPU 결과만 2.5.1), TensorFlow 2.21, Keras 3.15.1.
`step6`, `step7` 은 설치된 프레임워크 부분만 실행하므로 두 환경에서 각각 돌린다.
`step7` 의 PyTorch ONNX 내보내기는 2.5.1 환경(onnx 미설치)에서는 확인하지 않았다.
`cd code` 후 실행. Windows 콘솔에서 한글이 깨지면 `set PYTHONIOENCODING=utf-8`.
PDF 는 PowerPoint(COM)로 변환했다.
