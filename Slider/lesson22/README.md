# Lesson 22. Advancing into Specialized Domains

| 파일 | 설명 |
|---|---|
| `Lesson22_lecture.pptx` / `.pdf` | 강의 슬라이드 41장 |
| `Lesson22_해설집.md` | 해설집 + 3시간 시간표 + 실습 풀이 + 원본 검토 |
| `code/step1_vision_numpy.py` | 합성곱 직접 구현(흠집 검출: 있는가/어디에), 픽셀을 섞은 MLP |
| `code/step2_cnn_torch.py` | CNN 대 MLP (원래 그림 / 픽셀 섞은 그림) |
| `code/step3_language_numpy.py` | 단어 주머니, 위치 정보와 어텐션, TF-IDF 검색, 임베딩 검색(RAG 의 검색 단계) |
| `code/tabular.py` | 합성 이탈(churn) 데이터, AP·정밀도·재현율, permutation importance (NumPy) |
| `code/step4_tabular_numpy.py` | 정확도 함정, 로지스틱 회귀(NumPy), permutation importance |
| `code/step5_tabular_models.py` | XGBoost · MLP · 로지스틱 회귀 비교 (step4 의 출력이 먼저 한 번 더 나온다) |
| `code/timeseries.py`, `step6_timeseries_numpy.py` | 합성 수요 시계열, 기준선, 선형 AR, 데이터 누수 |
| `code/step7_timeseries_torch.py` | GRU · LSTM · TCN (3 시드), 창 평균 정규화 |
| `code/practice_solutions.py` | 실습 문제 5개 솔루션 |
| `deck/` | 슬라이드 생성 소스. `npm ci` 후 `node build.js` |

## 실행

```
pip install numpy torch torchvision xgboost transformers
cd code
python step1_vision_numpy.py
python step2_cnn_torch.py
python step3_language_numpy.py     # ④ 는 all-MiniLM-L6-v2 를 처음 한 번 내려받는다
python step4_tabular_numpy.py
python step5_tabular_models.py
python step6_timeseries_numpy.py
python step7_timeseries_torch.py
python practice_solutions.py
```

확인 환경: Python 3.11, NumPy 2.4, PyTorch 2.5.1+cu121 (RTX 4060 Ti), XGBoost 3.2.0, transformers 5.9. 표 데이터와 시계열은 코드로 만든 합성 데이터이며 실제 데이터의 결과를 보장하지 않는다. YOLO, DETR, U-Net, SAM, BERT, GPT, LLaMA, TabNet, FT-Transformer, TFT, Autoformer, Mamba, SHAP, 생성 모델을 쓰는 RAG·에이전트는 실행하지 않았다. 수치는 장비·시드에 따라 달라진다. Windows 콘솔 한글 깨짐 시 `set PYTHONIOENCODING=utf-8`. PDF 는 PowerPoint(COM)로 변환했다.
