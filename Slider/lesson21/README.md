# Lesson 21. Basic Industrial Deployment

| 파일 | 설명 |
|---|---|
| `Lesson21_lecture.pptx` / `.pdf` | 강의 슬라이드 40장 |
| `Lesson21_해설집.md` | 해설집 + 3시간 시간표 + 실습 풀이 + 원본 검토 |
| `code/data.py`, `code/mlp_numpy.py` | Fashion-MNIST, NumPy MLP (Lesson 16~20 과 같음) |
| `code/train_export.py` | 서비스에 올릴 모델 만들기 (`model/` 의 NumPy MLP, `--cnn` 이면 `cnn_scripted.pt`) |
| `code/inference.py` | 서버와 분리한 추론 코드: 전처리(`decode_image`), `Predictor` |
| `code/step1_http_numpy.py` | 표준 라이브러리 `http.server` 로 만든 서비스, 모델을 한 번 읽기 vs 요청마다 읽기 |
| `code/step2_preprocess_numpy.py` | 업로드 파일 모양별 정확도, 흰 배경, 이상한 입력 거부 |
| `code/original_api.py` | 원본 Listing 21.1 을 글자 그대로 옮긴 파일 (비교용) |
| `code/api.py` | 고친 FastAPI + TorchScript 서버 |
| `code/step3_fastapi_torch.py` | TestClient 로 원본·고친 서버 확인, 상태 코드, 직접 호출과 비교 |
| `code/step4_uvicorn_live.py`, `code/async_demo.py` | 진짜 uvicorn 서버로 지연·처리량·async def 측정 |
| `code/step5_ops_numpy.py` | 배치 효과, 시작 시 해시 검증, 시간 기록 미들웨어, `/predict_batch` |
| `code/practice_solutions.py` | 실습 문제 5개 솔루션 |
| `code/Dockerfile`, `requirements.txt` | CPU torch 2.5.1 로 고정한 컨테이너 (`docker build -t fashion-api:1 .`, `docker run -p 127.0.0.1:8000:8000 fashion-api:1`) |
| `deck/` | 슬라이드 생성 소스. `npm ci` 후 `node build.js` |

## 실행

```
pip install numpy pillow torch torchvision fastapi uvicorn python-multipart requests
cd code
python train_export.py --cnn          # model/ 과 cnn_scripted.pt 생성 (처음 한 번)
python step1_http_numpy.py
python step2_preprocess_numpy.py
python step3_fastapi_torch.py
python step4_uvicorn_live.py          # 포트 8765, 8766 을 쓴다
python step5_ops_numpy.py
python practice_solutions.py
```

직접 서버를 켜 보려면: `uvicorn api:app --host 127.0.0.1 --port 8000` 후 http://127.0.0.1:8000/docs

확인 환경: Python 3.11, NumPy 2.4, PyTorch 2.5.1+cu121, FastAPI 0.168.3, uvicorn 0.58.0. Docker 29.10.2 는 로컬 빌드·실행까지 했다. Render, Hugging Face, ngrok, 클라우드 VM(계정 필요), Gunicorn, GPU 컨테이너는 실행하지 않았다. 컨테이너에서 torch 를 고정하지 않으면 최신 2.16 에는 `torch.jit.load` 가 없어 서버가 시작하지 못한다. 수치는 장비·시드에 따라 달라진다. Windows 콘솔 한글 깨짐 시 `set PYTHONIOENCODING=utf-8`. PDF 는 PowerPoint(COM)로 변환했다.
