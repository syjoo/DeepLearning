# Lesson 17. Working Effectively with Google Colab

| 파일 | 설명 |
|---|---|
| `Lesson17_lecture.pptx` / `.pdf` | 강의 슬라이드 47장 |
| `Lesson17_해설집.md` | 해설집 + 3시간 시간표 + 실습 풀이 + 원본 검토 |
| `Lesson17_colab.ipynb` | Colab 실습 노트북 (GPU·Drive·체크포인트·TensorBoard) |
| `code/data.py` | Fashion-MNIST 를 NumPy 배열로 읽기 (Lesson 16 과 같음) |
| `code/mlp_numpy.py` | NumPy 분류기 (Lesson 16 Step 2 와 같음) |
| `code/step1_env_check.py` | 환경 점검: Colab 여부, 메모리, 디스크, GPU |
| `code/step2_timing.py` | 시간 재기, GPU 비동기 함정 |
| `code/step3_checkpoint_numpy.py` | 체크포인트와 이어 하기 (NumPy), 원자적 저장 |
| `code/step4_checkpoint_torch.py` | 체크포인트와 이어 하기 (PyTorch) |
| `code/step5_logging.py` | CSV + TensorBoard 기록 |
| `code/step6_data_io.py` | 작은 파일 여러 개 vs 큰 파일 하나 |
| `code/practice_solutions.py` | 실습 문제 5개 솔루션 |
| `code/make_images.py` | 슬라이드 그림 (step2, 5, 6 실행 후) |
| `code/make_notebook.py` | 노트북 생성 (`--smoke`: 매직을 뺀 코드를 로컬 실행) |
| `deck/` | 슬라이드 생성 소스. `npm ci` 후 `node build.js` |

## 실행

```
pip install numpy matplotlib psutil torch torchvision tensorboard
cd code
python data.py
python step1_env_check.py   # … step6, practice_solutions
```

step 파일은 Colab 셀에서도 돈다(Drive 가 mount 돼 있으면 체크포인트를 Drive 에 저장).
확인 환경: Python 3.11, NumPy 2.4, PyTorch 2.15(CPU, step4·5·노트북) / 2.5.1+cu121(GPU, step2).
Colab 에서 직접 실행해 확인하지는 않았다. Windows 콘솔 한글 깨짐 시 `set PYTHONIOENCODING=utf-8`. PDF 는 PowerPoint(COM)로 변환했다.
