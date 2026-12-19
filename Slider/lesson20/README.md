# Lesson 20. Saving, Loading, and Versioning Models

| 파일 | 설명 |
|---|---|
| `Lesson20_lecture.pptx` / `.pdf` | 강의 슬라이드 33장 |
| `Lesson20_해설집.md` | 해설집 + 3시간 시간표 + 실습 풀이 + 원본 검토 |
| `code/data.py`, `code/mlp_numpy.py` | Fashion-MNIST, NumPy MLP (Lesson 16~19 와 같음) |
| `code/modelstore.py` | 버전 폴더 + manifest.json + sha256 저장소 (NumPy) |
| `code/step1_save_numpy.py` | NumPy 저장·복원, 구조·전처리 불일치, float16 |
| `code/step2_state_dict_torch.py` | state_dict, strict=False, eval(), pickle 위험, safetensors |
| `code/step3_formats_torch.py` | TorchScript(trace/script), ONNX(dynamic_axes), torch.export |
| `code/step4_versioning_numpy.py` | 저장·덮어쓰기 거부·검증·변조 감지 |
| `code/step5_reproduce_compare_numpy.py` | 재현, 버전 비교, 승격·롤백 |
| `code/torch_common.py` | 원본의 CNN(Listing 20.6)과 학습 루프 |
| `code/practice_solutions.py` | 실습 문제 5개 솔루션 |
| `deck/` | 슬라이드 생성 소스. `npm ci` 후 `node build.js` |

## 실행

```
pip install numpy torch onnx onnxruntime safetensors
cd code
python step1_save_numpy.py
python step2_state_dict_torch.py
python step3_formats_torch.py        # onnx, onnxruntime 필요
python step4_versioning_numpy.py
python step5_reproduce_compare_numpy.py
python practice_solutions.py
```

확인 환경: Python 3.11, NumPy 2.4, PyTorch 2.5.1+cu121, onnx, onnxruntime 1.32, safetensors 0.7. SavedModel·MLflow·DVC 는 실행하지 않았다. 수치는 장비·시드에 따라 달라진다. Windows 콘솔 한글 깨짐 시 `set PYTHONIOENCODING=utf-8`. PDF 는 PowerPoint(COM)로 변환했다.
