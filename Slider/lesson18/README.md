# Lesson 18. Mixed Precision Training

| 파일 | 설명 |
|---|---|
| `Lesson18_lecture.pptx` / `.pdf` | 강의 슬라이드 42장 |
| `Lesson18_해설집.md` | 해설집 + 3시간 시간표 + 실습 풀이 + 원본 검토 |
| `code/data.py`, `code/mlp_numpy.py` | Fashion-MNIST, NumPy 분류기 (Lesson 16·17 과 같음) |
| `code/step1_float_formats.py` | FP32·FP16·BF16 비트 뜯어보기, 넘침·사라짐·묻힘 (NumPy) |
| `code/step2_loss_scaling.py` | 손실 스케일링과 동적 스케일러 (NumPy) |
| `code/step3_master_weights.py` | FP32 원본 가중치·FP32 누적이 필요한 이유 (NumPy) |
| `code/step4_mixed_mlp_numpy.py` | NumPy 혼합 정밀도 학습: FP32 vs 혼합 vs 순수 FP16 |
| `code/step5_amp_torch.py` | PyTorch AMP: CIFAR-10 ResNet18, FP32/TF32/FP16/BF16 (GPU) |
| `code/step6_amp_benchmark.py` | 행렬 곱 속도, 활성값 메모리 (GPU) |
| `code/step7_keras_policy.py` | Keras 혼합 정밀도 정책 |
| `code/practice_solutions.py` | 실습 문제 5개 솔루션 |
| `code/make_images.py` | 슬라이드 그림 (step2, 4, 5, 6 실행 후) |
| `deck/` | 슬라이드 생성 소스. `npm ci` 후 `node build.js` |

## 실행

```
pip install numpy matplotlib torch torchvision
cd code
python step1_float_formats.py   # … step4 (NumPy, GPU 불필요)
python step5_amp_torch.py       # GPU 필요, CIFAR-10 약 170MB 내려받음
python step7_keras_policy.py    # keras + (tensorflow 또는 KERAS_BACKEND=torch)
```

확인 환경: Python 3.11, NumPy 2.4, PyTorch 2.5.1+cu121 / RTX 4060 Ti (step5·6), Keras 3.15.1 (TF 2.21 · torch 2.15 백엔드).
GPU 측정값은 장비와 버전에 따라 다르다. Windows 콘솔 한글 깨짐 시 `set PYTHONIOENCODING=utf-8`. PDF 는 PowerPoint(COM)로 변환했다.
