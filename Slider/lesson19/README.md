# Lesson 19. Transfer Learning and Fine-Tuning

| 파일 | 설명 |
|---|---|
| `Lesson19_lecture.pptx` / `.pdf` | 강의 슬라이드 33장 |
| `Lesson19_해설집.md` | 해설집 + 3시간 시간표 + 실습 풀이 + 원본 검토 |
| `code/data.py`, `code/mlp_numpy.py` | Fashion-MNIST, NumPy 손실 함수 (Lesson 16~18 과 같음) |
| `code/transfer_np.py` | 층별 얼리기·층별 학습률을 지원하는 NumPy MLP (몸통 2층 + 머리) |
| `code/step1_pretrain_numpy.py` | NumPy 사전 학습, 환경이 바뀌면 무너짐 |
| `code/step2_strategies_numpy.py` | 처음부터 / 특징 추출 / 부분 / 전체, 가까운·먼 환경 |
| `code/step3_lr_forgetting_numpy.py` | 학습률, 파국적 망각, 층별 학습률, 점진적 해동 |
| `code/torch_common.py` | ResNet18 + Fashion-MNIST 공통 (3채널·64×64·정규화) |
| `code/step4_resnet_strategies_torch.py` | PyTorch ResNet18 세 전략 |
| `code/step5_pitfalls_torch.py` | 원본 코드의 오류와 BatchNorm 함정 |
| `code/step6_param_groups_torch.py` | 식 (19.1) 검증, 층별 학습률, 점진적 해동 |
| `code/step7_text_transfer_torch.py` | 작은 BERT 계열로 NLP 전이 |
| `code/practice_solutions.py` | 실습 문제 5개 솔루션 |
| `code/make_images.py` | 슬라이드 그림 (step2, 3, 4, 6 실행 후) |
| `deck/` | 슬라이드 생성 소스. `npm ci` 후 `node build.js` |

## 실행

```
pip install numpy matplotlib torch torchvision transformers
cd code
python step1_pretrain_numpy.py     # step1 → 2 → 3 순서 (_pretrained.npz 를 만든다)
python step4_resnet_strategies_torch.py   # GPU 권장, ResNet18 가중치 약 45MB 내려받음
python step7_text_transfer_torch.py       # 작은 BERT 계열 (약 90MB)
```

확인 환경: Python 3.11, NumPy 2.4, PyTorch 2.5.1+cu121, torchvision 0.20.1, transformers 5.9 / RTX 4060 Ti. 수치는 장비·시드에 따라 달라진다. Windows 콘솔 한글 깨짐 시 `set PYTHONIOENCODING=utf-8`. PDF 는 PowerPoint(COM)로 변환했다.
