# Lesson 23. Roadmap for the Industrial DL Engineer

| 파일 | 설명 |
|---|---|
| `Lesson23_lecture.pptx` / `.pdf` | 강의 슬라이드 40장 |
| `Lesson23_해설집.md` | 해설집 + 3시간 시간표 + 실습 풀이 + 원본 검토 |
| `code/common.py` | 합성 이메일 의도 데이터, NumPy 소프트맥스 회귀 |
| `code/step1_repro_numpy.py` | 설정·데이터·가중치 해시, 실험 기록(`runs/log.jsonl`), 재현성 |
| `code/step2_monitor_numpy.py` | 드리프트 감시: 정확도, 커버리지, OOV율, PSI, 경보 |
| `code/step3_api_numpy.py` | API 계약: 예측·확신도·근거, abstain·fallback·error, 모델 교체 |
| `code/step4_fairness_numpy.py` | 집단별 평가, 표본 가중치·데이터 보강, 모델 카드 |
| `code/step5_torch_serialize.py` | PyTorch 재현성, TorchScript·ONNX 저장과 출력 일치 |
| `code/practice_solutions.py` | 실습 문제 5개 솔루션 |
| `deck/` | 슬라이드 생성 소스. `npm ci` 후 `node build.js` |

## 실행

```
pip install numpy torch onnx onnxruntime
cd code
python step1_repro_numpy.py
python step2_monitor_numpy.py
python step3_api_numpy.py
python step4_fairness_numpy.py
python step5_torch_serialize.py
python practice_solutions.py
```

확인 환경: Python 3.11, NumPy 2.4, PyTorch 2.5.1 (CPU), onnx 1.24. 데이터는 모두 코드로 만든 합성 데이터이며 실제 서비스의 결과를 보장하지 않는다. MLflow, DVC, Docker, 클라우드 배포, SavedModel 은 실행하지 않았다. Windows 콘솔 한글 깨짐 시 `set PYTHONIOENCODING=utf-8`. PDF 는 PowerPoint(COM)로 변환했다.
