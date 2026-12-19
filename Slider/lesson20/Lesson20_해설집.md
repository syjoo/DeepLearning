# Lesson 20. Saving, Loading, and Versioning Models 해설집

> 튜링랩 프로그래밍학원 | TuringLab. Programming Academy
> 대상: 대학생 (초등학생도 따라올 수 있게 쉽게 풀어 쓴다)
> 슬라이드: `Lesson20_lecture.pptx` / `.pdf` (33장) | 코드: `code/` 폴더
> 원본: `ModernDeepLearningFoundations_STEP20.pdf` (Lesson 20, 126~131쪽)

---

## 0. 3시간 수업 시간표 (50분 수업 / 10분 휴식 × 3)

| 시간 | 교시 | 슬라이드 | 내용 | 직접 해보기 |
|---|---|---|---|---|
| 0:00–0:50 | 1교시 | 1–11 | 무엇을 저장하나, 가중치 저장·복원, 구조·전처리·eval() | `step1`, `step2` |
| 0:50–1:00 | 휴식 | | | |
| 1:00–1:50 | 2교시 | 12–19 | pickle 의 위험, TorchScript·ONNX·torch.export, 형식 고르기 | `step2 ④`, `step3` |
| 1:50–2:00 | 휴식 | | | |
| 2:00–2:50 | 3교시 | 20–27 | 버전 이름, manifest, 해시, 재현, 비교, 롤백, 도구 | `step4`, `step5` |
| 2:50–3:00 | 마무리 | 28–33 | 원본 검토, 실습 문제 5개와 솔루션 | `practice_solutions.py` |

Step 1, 4, 5 는 NumPy 만 쓴다. Step 2, 3 은 PyTorch 이며 CPU 로도 돈다. Step 3 은 `onnx`, `onnxruntime` 이 필요하다.

---

## 1교시. 무엇을, 어떻게 저장하나

### 1-1. 왜 저장이 중요한가

몇 시간 학습한 결과를 잃으면 시간이 사라진다. 그보다 더 큰 문제는 **재현**이다. 어떤 설정으로 만들었는지 모르면 "정확도 94%가 나왔다"는 말은 확인할 수 없는 주장이 된다. 팀원이나 서버가 모델을 받아도 구조와 전처리를 모르면 쓸 수 없다. 원본의 말처럼 모델 저장은 "미래의 나, 다음 사람과 맺는 약속"이다.

### 1-2. 모델 하나에 담겨야 하는 네 가지

| 담을 것 | 뜻 | 빠지면 |
|---|---|---|
| 가중치 | 학습으로 얻은 숫자들 | 모델이 없다 |
| 구조 | 층의 종류·크기·연결 | 숫자를 어디에 끼울지 모른다. 모양이 다르면 **오류**가 난다 |
| 전처리 | 입력을 만드는 규칙 (÷255, 28×28, 클래스 이름) | **오류 없이 엉뚱한 답**이 나온다 |
| 환경 | Python·라이브러리 버전, 시드 | 같은 설정으로 다시 학습해도 결과가 다를 수 있다 |

### 1-3. Step 1: NumPy 로 저장·복원 (`step1_save_numpy.py`)

가중치는 "이름이 붙은 배열들의 모음"일 뿐이다 (`W1`, `b1`, `W2`, `b2`). `np.savez` 로 한 파일에 저장하고 `np.load` 로 읽는다. 복원이 맞는지는 정확도가 아니라 **같은 입력의 출력이 같은가**로 확인한다. 결과는 비트까지 같았다 (파일 408 KB).

**구조**: 은닉 크기를 틀리게 가정하면 `could not broadcast ... (784,128) into (784,64)` 오류로 알려 준다.

**전처리**: 시험 정확도(정상 0.8348)는 입력을 이렇게 바꾸면 달라진다.

| 입력 | 정확도 |
|---|---|
| ÷255 를 잊음 | 0.8242 (조금만 떨어진다) |
| 그림을 눕힘 (전치) | **0.0696** |
| 흑백 반전 | **0.0991** |

÷255 를 잊어도 조금만 떨어지는 것은 이 ReLU MLP 의 성질(편향이 작으면 출력이 입력의 크기에 거의 비례) 때문이다. 모델마다 다르므로 믿지 말고 전처리를 기록한다.

**float16 저장**: 크기가 408 KB 에서 205 KB 로 줄고, 예측이 원본과 같은 비율은 1.0000 이었다. 이 모델에서는 문제가 없었지만 모델마다 대조해 확인한다.

### 1-4. Step 2: PyTorch `state_dict` (`step2_state_dict_torch.py`)

원본 Listing 20.7 의 방식이다. `state_dict` 는 "층 이름 → 텐서" 사전이다. 구조는 저장되지 않으므로 `Net` 클래스 코드가 있어야 복원할 수 있다.

```python
torch.save(model.state_dict(), "cnn_weights.pth")
m2 = Net()
m2.load_state_dict(torch.load("cnn_weights.pth", weights_only=True))
m2.eval()
```

원본의 CNN 은 3에폭에 시험 정확도 0.8784 였다. 원본 본문이 말한 94%는 재현되지 않았다 (10에폭 0.896, 별도로 한 번 측정).

**함정 ①: `strict=False`**. 층 이름이 다르면(`net` → `body`) 아무것도 불러지지 않는데도 오류가 없다. 반환값의 `missing_keys`, `unexpected_keys`(각각 4개)를 직접 확인해야 한다.

**함정 ②: `eval()` 은 저장되지 않는다**. BatchNorm 의 통계(`running_mean`, `running_var`)는 `state_dict` 에 들어 있지만 train/eval **모드**는 저장되지 않는다. 새로 만든 모델은 train 모드이므로, Dropout·BatchNorm 이 있으면 같은 입력을 두 번 넣어도 출력이 다르다(최대 차이 3.42). eval 모드에서는 0.00 이다. 원본의 CNN 은 Dropout·BatchNorm 이 없어 차이가 나지 않지만 습관으로 `eval()` 을 부른다.

#### 1교시 확인 질문 답

1. 가중치·구조·전처리·환경. 가장 조용히 틀리는 것은 전처리다.
2. 정확도는 우연히 비슷할 수 있고, 출력 비교는 비트 단위로 검증하기 때문이다.
3. 구조를 만드는 클래스 코드(와 전처리 규칙).
4. 반환된 `missing_keys`, `unexpected_keys`.

---

## 2교시. 안전하게 저장하고, 내보내기

### 2-1. torch.load 는 파일을 여는 순간 코드를 실행할 수 있다

`torch.save` 는 파이썬의 **pickle** 을 쓴다. pickle 은 복원 과정에서 임의의 함수를 호출하도록 만들 수 있다. 실험(무해한 `print` 로 시연):

- `torch.load(..., weights_only=False)` → 파일을 여는 도중 `print` 가 실행되었다. 악성 파일이라면 거기서 무엇이든 할 수 있다.
- `torch.load(..., weights_only=True)` → `UnpicklingError` 로 거부한다.
- **safetensors**: 텐서와 문자열 메타데이터만 담으므로 코드 실행이 불가능하다. 복원 결과는 일치했다.
- NumPy 에서는 `np.load(allow_pickle=False)` (기본값)가 같은 역할이다. `np.save` 로 딕셔너리를 저장하면 pickle 이 되므로 주의한다.

모델 허브에서 받은 파일은 곧 코드일 수 있다. 출처를 모르는 파일은 `weights_only=True` 로만 연다. 원본 Listing 20.7 은 `weights_only` 를 지정하지 않아 torch 2.5.1 에서 경고가 난다.

### 2-2. 세 가지 형식 (원본)

| 형식 | 용도 (원본) | 이 자료의 보충 |
|---|---|---|
| TorchScript | C++·모바일에서 파이썬 없이 실행 | Lesson 16 검토에서 PyTorch 2.10 폐기 예정으로 확인. 새 코드는 `torch.export` |
| SavedModel | TF Serving, TFLite, 클라우드 | Keras 3 에서는 `model.export()`, `model.save()` 는 `.keras` 파일 (Lesson 16 에서 확인) |
| ONNX | 프레임워크 간 이동, ONNX Runtime·Triton | `dynamic_axes` 와 대조가 필수 |

TensorFlow 는 이 PC 에 설치되어 있지 않아 SavedModel 은 이번에 새로 실행하지 않았다.

### 2-3. TorchScript: trace 는 녹화, script 는 번역 (Step 3 ①)

`torch.jit.trace` 는 예제 입력을 한 번 흘려 보내며 연산을 **녹화**한다. 원본 CNN 은 분기가 없어 저장·로드 후 출력 차이가 0 이었다. 그러나 입력에 따라 길이 갈리는 모델은 다르다.

```python
class Gate(nn.Module):
    def forward(self, x):
        if x.sum() > 0: return x * 2
        return x * -1
```

양수 예제로 trace 하면 `if` 의 한쪽만 기록된다. 입력이 −1 일 때 원본은 `[1,1,1]`, trace 는 `[-2,-2,-2]`(틀림), `script` 는 `[1,1,1]`(맞음)이다. 오류가 아니라 `TracerWarning` 경고만 나온다. 분기·반복이 입력에 달린 모델은 `script` 를 쓰거나 다양한 입력으로 출력을 대조한다.

### 2-4. ONNX: 배치 크기가 1 로 굳는다 (Step 3 ②)

원본 Listing 20.9 로 내보낸 ONNX 에 배치 8 을 넣으면 ONNX Runtime 이 `Got: 8 Expected: 1` 로 거부한다. 더미 입력 모양 `(1,1,28,28)` 이 그대로 고정되기 때문이다.

```python
torch.onnx.export(model, dummy_input, "cnn.onnx",
    input_names=["input"], output_names=["output"],
    dynamic_axes={"input": {0: "batch"}, "output": {0: "batch"}})
```

이렇게 내보내면 배치 8 이 통과하고 원본과의 최대 차이는 3.8e-06 이다. 0 이 아닌 것은 부동소수점 계산 순서가 달라서이며, "0 이어야 한다"가 아니라 "충분히 작아야 한다"로 판단한다. torch 2.5.1 에서는 `onnx` 패키지가 없으면 내보내기부터 오류가 난다(원본에 설치 안내가 없다).

### 2-5. torch.export 와 크기 (Step 3 ③ ④)

`torch.export` 는 TorchScript 를 대신하는 방식이다. 배치 8 로 원본과 대조한 결과 차이는 0 이었다. 파일 크기(KB)는 `.pth` 504, TorchScript 512, ONNX 503, `.pt2` 521 로 이 작은 모델(12.5만 파라미터)에서는 형식과 무관하게 비슷하다. 가중치가 대부분이기 때문이다.

### 2-6. 형식 고르기

| 하고 싶은 일 | 추천 |
|---|---|
| 학습을 이어서 하기, 가중치 공유 | `state_dict` + `weights_only=True` 또는 safetensors |
| 파이썬 없이 서버·기기에서 실행 (PyTorch) | `torch.export` |
| 다른 프레임워크·언어 | ONNX (`dynamic_axes`) + onnxruntime. 되돌려 학습하는 용도는 아니다 |
| TensorFlow 서빙 | SavedModel (Keras 3: `model.export`) |

어떤 형식이든 마지막은 "내보냄 → 불러옴 → 같은 입력 비교" 한 줄 검사다.

#### 2교시 확인 질문 답

1. pickle 이 복원 중에 코드를 실행하기 때문이다. `weights_only=True`, safetensors.
2. 입력에 따라 갈리는 분기가 있을 때. `script` 를 쓰거나 다양한 입력으로 대조한다.
3. 입력 모양이 `(1,…)` 로 고정되기 때문이다. `dynamic_axes`.
4. 같은 입력을 넣어 최대 차이를 본다. 부동소수점 연산 순서가 다르면 0 이 아닐 수 있다.

---

## 3교시. 버전 관리: 재현하고, 비교하고, 되돌리기

### 3-1. 폴더와 번호 (`modelstore.py`)

```
store/fashion-mlp/
    v1.0.0/  weights.npz  manifest.json
    v1.1.0/  weights.npz  manifest.json
    production.json      ← 서비스 중인 버전을 '가리키기만' 한다
```

번호는 `주.부.수` 로 쓴다. 구조가 바뀌면 주, 성능·설정이 바뀌면 부, 사소한 수정은 수를 올린다. 최신 버전을 고를 때 문자열 정렬을 쓰면 `v1.9.0` 이 `v1.10.0` 보다 크게 나오는 오류가 생기므로 숫자로 비교한다(실습 문제 2). 같은 번호로 덮어쓰지 않는다. 번호는 "이 파일은 이 내용이다"라는 약속이기 때문이다.

### 3-2. manifest.json: 모델의 설명서

원본이 말한 네 가지(학습 날짜, 변경 요약, 하이퍼파라미터, 시험 성능)에 다음을 더했다.

| 항목 | 이유 |
|---|---|
| `created`(UTC), `git_commit` | 언제, 어떤 코드로 만들었나 |
| `hyper` (epochs, seed, hidden …) | 다시 학습해 재현 |
| `metrics` (test_acc) | 버전 비교 |
| `arch`, `preprocess`, `classes` | 구조·전처리 불일치 방지 |
| `python`, `numpy`, `platform` | 환경 기록 |
| `files` (sha256) | 파일이 바뀌었는지 검증 |

### 3-3. Step 4: 저장·검증·변조 감지 (`step4_versioning_numpy.py`)

- 저장할 때 임시 파일에 쓰고 `os.replace` 로 교체해, 도중에 끊겨도 반쪽 파일이 남지 않는다 (Lesson 17 과 같은 원리).
- 같은 버전을 다시 저장하면 `FileExistsError`.
- 불러올 때 `manifest` 의 sha256 과 실제 파일을 비교한다. 파일 가운데의 1비트만 뒤집었더니 `해시가 다르다` 오류로 불러오기를 거부했다.
- `np.load(allow_pickle=False)` 로 열기 때문에 파일에 코드가 들어 있어도 실행되지 않는다.

### 3-4. Step 5: 재현·비교·롤백 (`step5_reproduce_compare_numpy.py`)

`manifest` 의 `hyper` 만 보고 다시 학습했더니 v1.1.0 의 가중치가 저장본과 **비트까지 같았다**. 시드만 바꾸면 가중치가 달랐다(최대 차이 0.485). 이번 결과는 같은 PC 의 NumPy 학습이므로 가능했다. GPU 나 다른 라이브러리 버전에서는 작은 차이가 생길 수 있다.

| 버전 | 에폭 | 은닉 | 시드 | 시험 정확도 |
|---|---|---|---|---|
| v1.0.0 | 2 | 128 | 0 | 0.8257 |
| v1.1.0 | 4 | 128 | 0 | **0.8422** |
| v1.2.0 | 4 | 64 | 1 | 0.8388 |

가장 높은 v1.1.0 을 `production.json` 으로 가리키고, 문제가 생기면 이 한 줄만 v1.0.0 으로 바꾸면 롤백된다(모델 파일은 그대로). 이 정확도 차이는 한 번 측정한 값이라 우열의 근거가 아니라 절차의 예시다.

### 3-5. 도구: Git · DVC · MLflow

| 도구 | 일 |
|---|---|
| Git | 코드·설정의 변경 이력. `manifest` 의 `git_commit` 으로 연결. 큰 가중치 파일에는 부적합 |
| DVC | 큰 데이터·모델 파일을 Git 처럼 버전 관리 (파일은 외부 저장소) |
| MLflow | 실험 기록과 모델 등록(Model Registry) |

DVC 와 MLflow 는 이 PC 에 설치되어 있지 않아 실행하지 않았고, 일반적인 역할만 소개했다. 도구가 하는 일은 오늘 손으로 만든 것(버전 폴더, manifest, 해시, 포인터)의 자동화다.

---

## 4. 실습 문제 풀이 (`practice_solutions.py`)

| 문제 | 답 |
|---|---|
| 1. `Net` 의 파라미터 수와 저장 크기 | 16·9+16 + 12544·10+10 = 125,610개 → float32 502,440 B, float16 251,220 B |
| 2. 최신 버전 고르기 | 숫자 튜플로 정렬하면 `v1.10.0`. 문자열 정렬은 `v1.9.0` (틀림) |
| 3. 1비트 변경 시 sha256 | 64자 중 57자가 달라진다 |
| 4. trace 가 틀리는 모델 | `x.mean() > 0` 분기. 입력 −1: 원본 `[0,0,0,0]`, trace `[-1,-1,-1,-1]`, script `[0,0,0,0]` |
| 5. `strict=False` 안전하게 | `missing_keys` 또는 `unexpected_keys` 가 비어 있지 않으면 `KeyError` |

---

## 5. 원본 자료 검토 결과

원본의 큰 방향(가중치·구조·환경을 모두 보존, 용도로 형식 고르기, 버전과 메타데이터)은 타당하다. 코드와 설명은 다음을 보완했다.

| 원본 | 문제 | 처리 |
|---|---|---|
| `torch.load("cnn_weights.pth")` | `weights_only` 미지정 → 경고(실행 확인). pickle 이라 열 때 코드 실행 가능(시연) | `weights_only=True`, safetensors |
| `torch.onnx.export` 예제 | `onnx` 가 없으면 오류 (torch 2.5.1, 실행 확인) | 설치 안내 |
| 같은 export | 배치 크기 1 로 고정, 배치 8 거부 (실행 확인) | `dynamic_axes` |
| `torch.jit.trace` | `if` 가 있으면 한쪽 길만 녹화 (실행 확인). TorchScript 는 폐기 예정 (Lesson 16 확인) | `script`, `torch.export`, 대조 |
| `model.save("my_model")` 로 SavedModel | Keras 3 는 `.keras` 파일, `export()` 사용 (Lesson 16). 이번에는 TF 미실행 | Lesson 16 내용 인용 |
| "94% 정확도" | 원본 CNN 은 3에폭 0.878, 10에폭 0.896 | 측정값만 사용 |
| 버전·메타데이터 권고만 있음 | 무엇을 어떻게 적고 검증할지 없음 | `modelstore.py` |

## 6. 이번 자료에서 확인하지 못한 것

- SavedModel, TFLite(LiteRT), TF Serving, MLflow, DVC, Triton 은 실행하지 않았다.
- 94% 는 같은 모델·3에폭, 10에폭(별도 1회 측정)으로 재현되지 않았다. 다른 학습 설정이면 다를 수 있다.
- 비트 동일 재현은 같은 PC 의 NumPy 결과다. GPU 학습 등 다른 환경의 재현성은 확인하지 않았다.
- 파일 크기와 ONNX 차이는 작은 CNN 의 값이다.
- 버전 간 정확도 차이는 1회 측정값이다.
