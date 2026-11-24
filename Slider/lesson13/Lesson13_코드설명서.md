# Lesson 13. 실습 코드 설명서

> **이 문서를 읽는 법**
> 파이썬을 막 배운 사람도 따라올 수 있게 썼다.
> 먼저 **0장(준비)** 과 **1장(꼭 알아야 할 파이썬 문법)** 을 읽는다. 그다음 파일 순서(Step 1 → 5)대로 읽으면 된다.
> 각 파일마다 **① 무엇을 하나 → ② 실행 방법 → ③ 코드 한 줄씩 읽기** 순서로 설명한다.

---

## 0장. 준비

### 0-1. 설치

명령 프롬프트(또는 PowerShell)에 한 줄씩 입력한다.

```
python -m pip install numpy matplotlib pillow scikit-learn
python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
```

| 라이브러리 | 하는 일 | 쓰는 파일 |
|---|---|---|
| **numpy** | 숫자 표(배열) 계산 | 모든 파일 |
| **matplotlib** | 그림 그리기 | `make_images.py`, `augment_demo.py` |
| **pillow (PIL)** | 그림 파일(.png) 읽기 | `augment_demo.py` |
| **scikit-learn** | 8×8 손글씨 숫자 데이터 제공 | Step 1~5 |
| **torch** | 딥러닝 (PyTorch) | Step 3~5, 솔루션 |

> **주의**: 파이썬은 **정식판**(예: 3.13.17)을 쓴다. 이름에 `a`, `b`, `rc`가 붙은 시험판(예: 3.13.0a5)에서는 NumPy가 열리지 않는다.
> 확인 방법: `python -VV`

### 0-2. 실행

`code` 폴더로 이동한 뒤 파일 이름을 입력한다.

```
cd code
python step1_transforms.py
```

### 0-3. 파일 한눈에 보기

| 파일 | 한 줄 설명 | 라이브러리 | 슬라이드 |
|---|---|---|---|
| `step1_transforms.py` | 뒤집기·회전·이동·확대·밝기·대비·노이즈를 직접 만든다 | NumPy | 18~24쪽 |
| `step2_label.py` | 변환이 정답(레이블)을 바꾸는지 실험한다 | NumPy | 12~13쪽 |
| `step3_pipeline.py` | 매번 다른 무작위 변환을 이어 붙이는 파이프라인 | PyTorch | 30~32쪽 |
| `step4_compare.py` | 증강이 있을 때와 없을 때 성능 비교 | PyTorch | 34~38쪽 |
| `step5_advanced.py` | Cutout·Mixup·CutMix·TTA | PyTorch | 41~44쪽 |
| `practice_solutions.py` | 실습 문제 5개의 풀이 | NumPy + PyTorch | 46~54쪽 |
| `make_images.py` | 슬라이드에 들어간 그림을 만든다 | 전부 | — |
| `augment_demo.py` | `input.png` 사진에 모든 증강 기법을 적용해 한 장으로 비교 | NumPy | 전체 |

파일끼리의 관계 (화살표 = "가져다 쓴다"):

```
step1_transforms.py ──→ step2_label.py
        │
        ├──→ step4_compare.py ──→ step5_advanced.py ──→ make_images.py
        │          ↑
step3_pipeline.py ─┘
        │
        └──→ practice_solutions.py

step1_transforms.py ──→ augment_demo.py
```

---

## 1장. 꼭 알아야 할 파이썬 문법

이 코드들에 자주 나오는 문법만 골랐다.

### 1-1. `import` — 남이 만든 도구 가져오기

```python
import numpy as np                       # numpy를 np라는 짧은 이름으로 쓴다
from step1_transforms import rotate      # 다른 파일(step1_transforms.py)의 rotate 함수만 가져온다
```

### 1-2. `def` — 함수 만들기

```python
def flip_h(img):          # 이름이 flip_h, 입력(매개변수)이 img인 함수
    return img[:, ::-1]   # 결과를 돌려준다
```

한 줄짜리는 `def flip_h(img): return img[:, ::-1]` 처럼 붙여 쓰기도 한다.

**기본값이 있는 매개변수**: `def mixup(x, y, alpha=0.4):` → `alpha`를 안 주면 0.4가 된다.

### 1-3. `lambda` — 이름 없는 한 줄 함수

```python
f = lambda a: a * 2      # def f(a): return a * 2 와 같다
f(3)                     # 6
```

### 1-4. 여러 값 한꺼번에 주고받기

```python
h, w = img.shape                 # img.shape가 (8, 8)이면 h=8, w=8
def f(): return 1, 2             # 두 값을 돌려줌
a, b = f()                       # a=1, b=2
```

### 1-5. 리스트 컴프리헨션 — 반복을 한 줄로

```python
[x * 2 for x in range(3)]        # [0, 2, 4]
# 아래와 같은 뜻:
result = []
for x in range(3): result.append(x * 2)
```

### 1-6. f-문자열 — 글자 안에 값 넣기

```python
lam = 0.7
print(f"λ={lam:.2f}")            # λ=0.70   (:.2f = 소수 둘째 자리까지)
```

### 1-7. `assert` — "이게 맞아야 해!" 검사

```python
assert 1 + 1 == 2, "틀리면 이 메시지와 함께 멈춘다"
```

조건이 맞으면 아무 일도 없고, 틀리면 프로그램이 멈춘다. 코드가 제대로 동작하는지 스스로 점검할 때 쓴다.

### 1-8. `if __name__ == "__main__":`

```python
if __name__ == "__main__":
    print("이 파일을 직접 실행했을 때만 보인다")
```

다른 파일이 이 파일을 `import`할 때는 이 아래 부분이 실행되지 **않는다**. 함수만 빌려 쓰고 실험은 안 돌리게 하는 장치다.

### 1-9. `class` — 설정을 기억하는 도구 만들기

```python
class GaussianNoise:
    def __init__(self, sigma):           # 만들 때 한 번 실행: 설정 저장
        self.sigma = sigma
    def __call__(self, x):               # 함수처럼 부를 때 실행
        return x + 노이즈 * self.sigma

noise = GaussianNoise(0.05)              # __init__ 실행 → sigma=0.05 기억
y = noise(x)                             # __call__ 실행
```

* `self` = "나 자신". `self.sigma`는 "내가 기억하는 sigma"다.
* `__call__`이 있으면 만든 물건을 **함수처럼** `noise(x)`로 부를 수 있다.

---

## 2장. NumPy 기초 — 이미지는 숫자 표다

### 2-1. 배열과 모양(shape)

```python
img = np.zeros((8, 8))       # 8행 8열, 전부 0인 표
img.shape                    # (8, 8)
```

| 이미지 종류 | shape | 뜻 |
|---|---|---|
| 흑백 | (H, W) | 세로 H칸 × 가로 W칸 |
| 컬러 | (H, W, 3) | 칸마다 R, G, B 3개 값 |
| 여러 장 (PyTorch) | (N, C, H, W) | N장 × 채널 C × 세로 × 가로 |

이 강의에서 픽셀 값은 **0(검정)~1(흰색)** 사이의 실수다.

### 2-2. 슬라이싱 — 표의 일부 꺼내기

```python
img[2, 3]          # 2행 3열 한 칸
img[0:3, :]        # 0~2행 전체 (끝 번호 3은 포함 안 됨)
img[:, ::-1]       # 모든 행, 열 순서를 거꾸로 → 좌우 뒤집기!
img[::-1]          # 행 순서를 거꾸로 → 위아래 뒤집기
img[..., 0]        # 컬러 그림의 R(빨강) 채널만. ...은 "앞쪽 차원 전부"
```

`시작:끝:간격`에서 간격이 `-1`이면 **거꾸로** 읽는다.

### 2-3. 표 전체에 한 번에 계산

```python
img * 2            # 모든 칸에 2를 곱함 (for문 없이!)
img + 0.2          # 모든 칸에 0.2를 더함
np.clip(img, 0, 1) # 0보다 작으면 0, 1보다 크면 1로 자름
```

### 2-4. 자주 나오는 NumPy 함수

| 함수 | 뜻 | 예 |
|---|---|---|
| `np.where(조건, A, B)` | 칸마다 조건이 참이면 A, 거짓이면 B | `np.where(x > 0, x, 0)` |
| `np.stack([a, b], -1)` | 여러 표를 새 차원으로 쌓기 | R, G, B 표 3개 → 컬러 그림 |
| `np.floor(x)` | 내림 | 2.7 → 2 |
| `np.eye(2)` | 2×2 단위행렬 I | [[1,0],[0,1]] |
| `A @ B` | 행렬 곱 | |
| `x.mean()` | 평균 | |
| `rng = np.random.default_rng(0)` | 난수 생성기 (0 = 씨앗, 같은 씨앗이면 같은 난수) | |
| `rng.normal(0, s, shape)` | 정규분포 난수 | 노이즈 |
| `rng.uniform(a, b)` | a~b 사이 고르게 | |
| `rng.integers(a, b)` | a 이상 b 미만 정수 | |
| `rng.beta(a, a)` | Beta 분포 난수 | Mixup의 λ |

---

## 3장. `step1_transforms.py` — 변환 직접 만들기 (NumPy)

### ① 무엇을 하나

라이브러리 없이 **뒤집기, 이동, 회전, 확대, 밝기, 대비, 노이즈**를 직접 만든다. 다른 파일들이 이 함수들을 가져다 쓴다.

### ② 실행

```
python step1_transforms.py
```

```
원본 합: 18.375 | 오른쪽으로 1칸 이동 후 합: 18.375
밝기 +0.2 평균: 0.479 원본 평균: 0.287
노이즈 0.1 후 원본과의 평균 차이: 0.059
```

### ③ 코드 읽기

#### 데이터 불러오기

```python
def load():
    d = load_digits()                                   # scikit-learn의 8×8 손글씨 숫자 1797장
    return (d.images / 16.0).astype(np.float32), d.target
```

* 원래 값은 0~16이다. 16으로 나눠 **0~1**로 맞춘다.
* `d.target`은 정답(0~9)이다.
* 결과: 그림 `(1797, 8, 8)`, 정답 `(1797,)`.

#### 뒤집기

```python
def flip_h(img): return img[:, ::-1]      # 열 순서를 거꾸로 = 좌우 뒤집기
```

#### warp — 회전·이동·확대의 핵심

```python
def warp(img, A, t):
    h, w = img.shape
    c = np.array([(h - 1) / 2, (w - 1) / 2])                     # ① 그림의 중심
    ys, xs = np.mgrid[0:h, 0:w]                                  # ② 모든 칸의 (행, 열) 번호
    p = np.stack([ys, xs], -1).reshape(-1, 2) - c                # ③ 중심 기준 좌표로
    q = p @ A.T + c + t                                          # ④ 입력에서 읽을 위치
    y0, x0 = np.floor(q[:, 0]).astype(int), np.floor(q[:, 1]).astype(int)   # ⑤ 왼쪽 위 칸
    fy, fx = q[:, 0] - y0, q[:, 1] - x0                          # ⑥ 소수 부분
    def px(y, x): ...                                            # ⑦ 그림 밖이면 0
    out = (px(y0, x0) * (1 - fy) * (1 - fx) + ...)               # ⑧ 쌍선형 보간
    return out.reshape(h, w)
```

| 번호 | 하는 일 | 쉬운 말 |
|---|---|---|
| ① | 중심 c 계산 | 8×8이면 (3.5, 3.5) |
| ② | `np.mgrid` | 출력의 모든 칸 번호를 한꺼번에 만든다 |
| ③ | `reshape(-1, 2)` | 64칸을 (64, 2) 모양 목록으로 펼친다. `-1`은 "알아서 계산" |
| ④ | `q = A(p − c) + c + t` | 슬라이드 19쪽 식. **출력 칸 → 입력 위치** (역방향) |
| ⑤⑥ | 내림과 소수 부분 | q = 2.7이면 칸 2, 소수 0.7 |
| ⑦ | `px` | 그림 밖을 읽으면 0(검정) |
| ⑧ | 4칸 가중 평균 | 쌍선형 보간 (`Explanation13.md` 참고) |

> **왜 거꾸로(출력 → 입력) 계산할까?** 입력 칸을 출력으로 보내면 출력에 빈칸(구멍)이 생긴다. 출력 칸마다 "어디서 왔나"를 물으면 모든 칸이 값을 받는다. 자세한 내용은 `Explanation13.md`를 참고한다.

#### 회전·이동·확대 = warp에 행렬만 바꿔 넣기

```python
def rotate(img, deg):
    th = np.deg2rad(deg)                                   # 도(°) → 라디안
    A = np.array([[np.cos(th), np.sin(th)], [-np.sin(th), np.cos(th)]])
    return warp(img, A, np.zeros(2))
def shift(img, dy, dx): return warp(img, np.eye(2), np.array([-dy, -dx], float))
def zoom(img, s):       return warp(img, np.eye(2) / s, np.zeros(2))
```

| 함수 | A | t | 왜? |
|---|---|---|---|
| `rotate` | 회전 행렬 (−θ) | 0 | 거꾸로 돌려서 읽는다 |
| `shift` | I (아무것도 안 함) | (−dy, −dx) | 반대쪽에서 읽어야 그림이 밀려 보인다 |
| `zoom` | I / s | 0 | 거리를 s로 나눈 곳에서 읽는다 |

#### 밝기·대비·노이즈 — 위치는 그대로, 값만 바꾸기

```python
def brightness_contrast(img, b=0.0, c=1.0):
    return np.clip((img - 0.5) * c + 0.5 + b, 0, 1)
```

* `(img - 0.5) * c + 0.5` → **대비**: 중간 회색 0.5를 기준으로 밝은 곳은 더 밝게, 어두운 곳은 더 어둡게 (c > 1).
* `+ b` → **밝기**: 모든 칸에 같은 값을 더한다.

```python
def add_noise(img, sigma, rng):
    return np.clip(img + rng.normal(0, sigma, img.shape), 0, 1)
```

* 칸마다 다른 난수 ε ~ N(0, σ²)을 더한다.

#### 자기 점검

```python
assert np.allclose(rotate(img, 0), img, atol=1e-6), "회전 0도는 원본과 같아야 한다"
```

* `np.allclose(a, b, atol=...)`: 두 표가 거의 같은지 (차이가 atol 이하인지) 검사한다. 실수 계산에는 아주 작은 오차가 생기므로 `==` 대신 쓴다.

---

## 4장. `step2_label.py` — 변환이 정답을 바꾸는가?

### ① 무엇을 하나

"6을 180° 돌리면 9가 된다"처럼, **어떤 변환은 정답을 바꿔 버린다.** 이것을 숫자로 확인한다.

### ② 실행

```
python step2_label.py
```

### ③ 코드 읽기

```python
means = np.stack([X[y == k].mean(0) for k in range(10)])     # 숫자 0~9 각각의 평균 그림
```

* `X[y == k]`: 정답이 k인 그림만 골라낸다 (조건으로 고르기).
* `.mean(0)`: 그 그림들을 칸마다 평균 → "숫자 k의 대표 그림".

```python
def guess(img): return int(np.argmin(((means - img) ** 2).sum((1, 2))))
```

* 아주 단순한 판정기: 10개 대표 그림 중 **가장 닮은(차이가 가장 작은)** 것을 답으로 고른다.
* `(means - img) ** 2`: 칸마다 차이의 제곱. `.sum((1, 2))`: 그림마다 합계. `np.argmin`: 가장 작은 것의 번호.

```python
def keep_rate(T, digit=None):
    ...
    return np.mean([guess(T(X[i])) == y[i] for i in idx])
```

* 변환 T를 적용한 뒤에도 판정이 정답과 같은 **비율**. 1.0이면 정답이 100% 유지된다.

실행 결과 예 (일부):

```
좌우 뒤집기     정답 유지율 0.36       ← 숫자는 뒤집으면 안 된다
6을 180도 돌리면 판정: {..., 9: 148}   ← 대부분 9로 판정!
```

---

## 5장. `step3_pipeline.py` — 온라인 증강 파이프라인 (PyTorch)

### ① 무엇을 하나

학습할 때마다 **매번 새로 뽑은 무작위 값**으로 변환한다 (온라인 증강). 여러 변환을 **줄줄이 이어 붙이는** `Compose` 구조를 만든다.

### ② 실행

```
python step3_pipeline.py
```

```
모양 유지: True | 같은 입력을 두 번 넣으면 결과가 다르다: True
회전 0, 이동 0이면 원본과 같다: True
```

### ③ 코드 읽기

#### PyTorch 텐서

* **텐서(tensor)** = PyTorch의 배열. NumPy 배열과 거의 같다.
* 그림 묶음 모양: `(N, 1, H, W)` = N장, 채널 1개(흑백), 세로, 가로.
* `torch.rand(n)`: 0~1 난수 n개. `torch.randn_like(x)`: x와 같은 모양의 N(0, 1) 난수.

#### RandomAffine — 샘플마다 다른 회전·이동

```python
class RandomAffine:
    def __init__(self, deg=0, shift=0): self.deg, self.shift = deg, shift
    def __call__(self, x):
        n, _, h, w = x.shape
        th = (torch.rand(n) * 2 - 1) * self.deg * math.pi / 180      # −deg ~ +deg 사이 각도 n개
        t = (torch.rand(n, 2) * 2 - 1) * self.shift * 2 / h          # 이동량 n개
        A = torch.zeros(n, 2, 3)                                     # 2×3 행렬 n개 (회전 + 이동)
        A[:, 0, 0], A[:, 0, 1], A[:, 1, 0], A[:, 1, 1] = th.cos(), th.sin(), -th.sin(), th.cos()
        A[:, :, 2] = t
        grid = F.affine_grid(A, x.shape, align_corners=False)        # 출력 칸마다 "입력의 어디"
        return F.grid_sample(x, grid, padding_mode="zeros", align_corners=False)   # 그 위치를 보간해 읽기
```

* `torch.rand(n) * 2 - 1`: 0~1 난수를 **−1~1**로 바꾸는 흔한 요령.
* `_`: "이 값은 안 쓴다"는 표시 (여기서는 채널 수).
* `affine_grid` + `grid_sample` = Step 1의 `warp`를 PyTorch가 대신 해 주는 것이다.
* PyTorch는 좌표를 픽셀이 아니라 **−1~1** 범위로 쓴다. 그래서 `* 2 / h`로 단위를 바꾼다.

> **참고**: 이 파일은 좌표를 (x, y) 순서로 쓴다. 그래서 같은 행렬이어도 회전 방향이 Step 1(NumPy)과 반대다. 각도를 ± 범위에서 무작위로 뽑으므로 학습 결과에는 영향이 없다.

#### GaussianNoise, HFlip, Compose

```python
class Compose:
    def __init__(self, ts): self.ts = ts           # 변환 목록 저장
    def __call__(self, x):
        for t in self.ts: x = t(x)                 # 하나씩 차례로 적용
        return x

aug = Compose([RandomAffine(10, 1), GaussianNoise(0.05)])   # 회전·이동 → 노이즈
out = aug(x)
```

* `HFlip(p=0.5)`: 그림마다 50% 확률로 좌우 뒤집기. `torch.where(m, 뒤집은 것, 원본)`으로 그림마다 고른다.

---

## 6장. `step4_compare.py` — 증강이 정말 도움이 될까?

### ① 무엇을 하나

**150장만** 학습에 쓰고 나머지로 시험한다. 같은 모델, 같은 학습 횟수에서 **증강 방식만** 바꿔 5번씩 실험하고 평균을 낸다.

| 이름 | 증강 |
|---|---|
| 증강 없음 | 없음 |
| 약한 증강 (온라인) | 회전 ±10°, 이동 ±1, 노이즈 0.05 (매번 새로) |
| 오프라인 5배 | 약한 증강으로 미리 5배 늘려 저장 (이후 고정) |
| 너무 센 증강 | 회전 ±60°, 이동 ±3, 노이즈 0.4 |
| 좌우 뒤집기 (나쁜 예) | 숫자를 뒤집음 → 정답이 깨짐 |

### ② 실행

```
python step4_compare.py
```

학습을 25번 하므로 몇 분 걸린다. 결과를 `_res.npy`, `_res_std.npy`에 저장한다 (`make_images.py`가 사용).

### ③ 코드 읽기

#### 모델

```python
def model():
    return nn.Sequential(
        nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),    # 8×8 → 4×4
        nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),   # 4×4 → 2×2
        nn.Flatten(), nn.Linear(32 * 2 * 2, 10))                       # → 숫자 10개 점수
```

* `nn.Sequential`: 층을 순서대로 쌓는다 (Compose와 같은 생각).
* 작은 CNN이다. 마지막에 0~9 각각의 점수 10개가 나온다.

#### 학습 한 번 (run)

```python
perm = torch.randperm(len(X), generator=g)        # 순서를 무작위로 섞은 번호
tr, rest = perm[:N_TRAIN], perm[N_TRAIN:]         # 앞 150개는 학습, 나머지는 검증
...
for s in range(steps):
    idx = torch.randint(0, len(xtr), (32,))       # 32장 무작위로 뽑기 (미니배치)
    loss = loss_fn(net(f(xtr[idx])), ytr[idx])   # 증강 f → 모델 → 손실
    opt.zero_grad(); loss.backward(); opt.step()  # 기울기 초기화 → 역전파 → 가중치 갱신
```

* **증강은 학습 그림에만** 적용한다 (`f(xtr[idx])`). 검증 그림은 건드리지 않는다.
* `xo`: "현장"을 흉내 낸 어려운 검증셋. 약간 돌아가고 노이즈가 낀 검증 그림이다.
* `torch.no_grad()`: 평가할 때는 학습하지 않으니 기울기 계산을 끈다 (빠르고 메모리 절약).
* `.argmax(1)`: 점수 10개 중 가장 큰 것의 번호 = 모델의 답.

---

## 7장. `step5_advanced.py` — Cutout · Mixup · CutMix · TTA

### ① 무엇을 하나

최신 증강 기법 3가지와 TTA(시험할 때 증강)를 Step 4와 같은 조건으로 비교한다.

### ② 실행

```
python step5_advanced.py
```

### ③ 코드 읽기

#### Cutout — 구멍 뚫기

```python
def cutout(x, size=3):
    x = x.clone(); n, _, h, w = x.shape                     # 원본을 망가뜨리지 않게 복사
    cy, cx = torch.randint(0, h, (n,)), torch.randint(0, w, (n,))     # 그림마다 구멍 중심
    for i in range(n):
        x[i, :, max(0, cy[i] - size // 2):cy[i] + size // 2 + 1, ...] = 0    # size×size를 0으로
    return x
```

* `//`: 몫만 구하는 나눗셈 (3 // 2 = 1).
* `max(0, ...)`: 그림 왼쪽·위쪽 밖으로 나가지 않게.
* **정답은 그대로** 둔다.

#### Mixup — 두 그림을 투명하게 겹치기

```python
def mixup(x, y, alpha=0.4):
    lam = float(np.random.beta(alpha, alpha))       # λ ~ Beta(α, α)
    j = torch.randperm(len(x))                      # 섞을 짝꿍 (배치 순서를 뒤섞음)
    return lam * x + (1 - lam) * x[j], lam, y, y[j]
```

손실도 같은 비율로 섞는다:

```python
loss = lam * ce(out, ya) + (1 - lam) * ce(out, yb2)
```

λ와 α의 뜻은 `Explanation13.md`의 P42 장을 참고한다.

#### CutMix — 조각 붙이기

```python
lam = float(np.random.beta(alpha, alpha))
ch, cw = int(h * (1 - lam) ** .5), int(w * (1 - lam) ** .5)    # 조각 넓이가 (1−λ)가 되도록
...
x[:, :, y0:y1, x0:x1] = x[j][:, :, y0:y1, x0:x1]               # 짝꿍 그림의 같은 위치 조각을 붙임
lam = 1 - (y1 - y0) * (x1 - x0) / (h * w)                       # 실제로 남은 원본의 넓이 비율
```

* `** .5`: 제곱근. 넓이가 (1−λ)인 정사각형의 한 변 = √(1−λ).
* 조각이 그림 밖으로 잘리면 넓이가 줄어든다. 그래서 마지막 줄에서 λ를 **다시 계산**한다.

#### TTA — 시험 볼 때도 증강

```python
tta = torch.stack([F.softmax(net(RandomAffine(10, 1)(xv)), 1) for _ in range(16)]).mean(0)
```

* 검증 그림을 **16번** 조금씩 다르게 변형해 예측한다. 그 확률(`softmax`)을 **평균**내어 최종 답을 정한다.
* 여러 번 물어보고 다수결하는 것과 비슷하다.

---

## 8장. `practice_solutions.py` — 실습 문제 풀이

### ② 실행

```
python practice_solutions.py
```

| 문제 | 코드가 하는 일 |
|---|---|
| 1 | 손으로 푸는 문제 → 해설집 참고 |
| 2 | 저장 용량 = 세로 × 가로 × 채널 × 장수 × 배수 (1픽셀 = 1바이트) |
| 3 | Mixup 손계산: `0.7 * x1 + 0.3 * x2` = [0.7, 0.3, 0.52] |
| 4 | 무작위 밝기·대비: `rng.uniform`으로 b, c를 뽑아 적용, 결과가 0~1 안인지 `assert`로 검사 |
| 5 | **데이터 누수** 실험: 증강을 분할 **전에** 하면 검증 점수가 부풀려진다 |

### 문제 5 자세히

```python
# (나쁨) 늘린 뒤에 분할
xs = torch.cat([Xt[pool]] + [aug(Xt[pool]) for _ in range(4)])   # 300장 → 1500장
q = torch.randperm(len(xs)); tr, va = q[:1000], q[1000:]          # 그다음 학습/검증으로 나눔
```

같은 원본의 변형본이 학습과 검증 **양쪽에** 들어간다. 그러면 검증 문제를 미리 본 셈이 되어 점수가 실제보다 높게 나온다.

```python
# (좋음) 원본을 먼저 분할한 뒤 학습 쪽만 증강
tr_o, va_o = pool[:200], pool[200:]
```

* `torch.cat([a, b, ...])`: 텐서 여러 개를 이어 붙인다.
* `[a] + [b, c]`: 리스트끼리 `+`는 이어 붙이기다.

---

## 9장. `make_images.py` — 슬라이드 그림 만들기

### ② 실행

```
python step4_compare.py      # 먼저! (_res.npy 생성)
python make_images.py
```

결과는 `../images/` 폴더에 저장된다.

### ③ 코드 읽기

```python
plt.rcParams.update({"font.family": "Malgun Gothic", ...})   # 한글이 깨지지 않게 '맑은 고딕'
def save(fig, n): fig.tight_layout(); fig.savefig(...); plt.close(fig)
def show(ax, im, title=""): ax.imshow(im, cmap="gray_r", vmin=0, vmax=1, ...)
```

* `fig, axes = plt.subplots(2, 4)`: 2행 4열의 그림 칸 8개를 만든다.
* `ax.imshow(...)`: 칸 하나에 그림을 그린다. `cmap="gray_r"`은 흑백 반전(0 = 흰색).
* `for ax, (t, im) in zip(axes.ravel(), ts)`: 칸과 (제목, 그림)을 짝지어 하나씩 그린다.
  * `zip(a, b)`: 두 목록을 짝지어 준다.
  * `axes.ravel()`: 2×4 칸을 한 줄로 펼친다.

| 저장 파일 | 내용 |
|---|---|
| `transforms.png` | 변환 모음 |
| `label_break.png` | 정답이 바뀌는 변환 |
| `online_samples.png` | 같은 그림이 매번 다르게 |
| `mild_vs_strong.png` | 약한 증강 vs 센 증강 |
| `aug_compare.png` | Step 4 결과 그래프 |
| `mixup.png` | Cutout / Mixup / CutMix |

---

## 10장. `augment_demo.py` — 내 사진으로 증강 기법 모두 보기

### ① 무엇을 하나

`input.png`(컬러 사진)에 이 강의의 증강 기법 **13가지**를 적용해 한 장에 모아 보여 준다.

| 기법 | 방식 |
|---|---|
| 뒤집기·회전·이동·확대·축소·밝기·대비·노이즈 | Step 1 함수를 **그대로** 사용 |
| Cutout·Mixup·CutMix | Step 5의 식을 사진 1장용(NumPy)으로 옮김 |
| Color Jitter·Crop & Resize | 슬라이드에 코드가 없어 **torchvision의 일반적인 방식**을 NumPy로 구현 |

### ② 실행

```
python augment_demo.py                          # 기본: ../input.png
python augment_demo.py 내사진.png               # 다른 사진
python augment_demo.py 내사진.png 섞을사진.png   # Mixup·CutMix 상대 사진 지정
```

* `sys.argv`: 명령어 뒤에 적은 단어들의 목록. `sys.argv[1]`이 첫 번째 사진 이름이다.
* 상대 사진을 안 주면 입력 사진을 위아래로 뒤집어 쓴다.
* 결과: `augment_demo.png`로 저장하고 창으로도 띄운다.

### ③ 코드 읽기

#### 사진 읽기

```python
def read(path, size=None):
    im = Image.open(path).convert("RGB")             # 사진 열기 → RGB 3채널로
    if size: im = im.resize(size)                    # 크기 맞추기 (Mixup 상대용)
    return np.asarray(im, np.float32) / 255          # 0~255 → 0~1
```

#### 컬러 사진에 Step 1 함수 쓰기

```python
def per_channel(f, img, *args):
    return np.stack([f(img[..., k], *args) for k in range(img.shape[2])], -1)
```

* Step 1의 `rotate` 등은 **흑백(2차원)** 용이다. 그래서 R, G, B를 **하나씩** 꺼내 변환한 뒤 다시 쌓는다.
* `*args`: "나머지 입력을 전부 받아서 그대로 넘긴다". `per_channel(rotate, img, 30)` → `rotate(R채널, 30)`, …

#### Color Jitter — 색을 무작위로 흔들기

```python
def color_jitter(img, rng, brightness=0.4, contrast=0.4, saturation=0.4, hue=0.1):
    b, c, s = (rng.uniform(1 - a, 1 + a) for a in (brightness, contrast, saturation))   # 0.6~1.4
    dh = rng.uniform(-hue, hue)                                                          # −0.1~0.1
    ...
    for k in rng.permutation(4): img = (f_b, f_c, f_s, f_h)[k](img)     # 네 가지를 무작위 순서로
```

| 단계 | 함수 | 계산 | 쉬운 말 |
|---|---|---|---|
| 밝기 | `f_b` | x × b | 전체를 b배 밝게 |
| 대비 | `f_c` | (x − 평균) × c + 평균 | 평균 밝기를 기준으로 차이를 c배 |
| 채도 | `f_s` | 흑백 + (x − 흑백) × s | 흑백에서 멀어질수록 색이 진해짐 |
| 색조 | `f_h` | HSV로 바꿔 색상환을 dh만큼 돌림 | 빨강 → 주황처럼 색이 이동 |

* **흑백 값** `gray(img)` = 0.299·R + 0.587·G + 0.114·B. 사람 눈은 초록에 가장 민감해서 초록 비중이 크다.
* **HSV**: 색을 **색조(H, 무슨 색)**, **채도(S, 얼마나 진한지)**, **명도(V, 얼마나 밝은지)** 로 나타내는 방법. 색조는 무지개 색을 동그랗게 이은 **색상환** 위의 위치(0~1)다. `% 1`로 1을 넘으면 0으로 돌아오게 한다.
* 슬라이드(Step 1)의 밝기는 **더하기**(+b)였지만, torchvision 방식은 **곱하기**(×b)다.

> 이 구현은 torchvision의 `adjust_brightness / contrast / saturation / hue`와 결과를 비교해, 차이가 0.00004 이하인 것을 확인했다.

#### Crop & Resize (RandomResizedCrop) — 무작위로 잘라 늘리기

```python
def random_resized_crop(img, rng, scale=(0.08, 1.0), ratio=(3 / 4, 4 / 3)):
    for _ in range(10):
        area = H * W * rng.uniform(*scale)                               # ① 넓이: 원본의 8%~100%
        r = np.exp(rng.uniform(np.log(ratio[0]), np.log(ratio[1])))     # ② 가로/세로 비율: 3/4~4/3
        w, h = int(round((area * r) ** .5)), int(round((area / r) ** .5))   # ③ 가로, 세로 길이
        if 0 < w <= W and 0 < h <= H:                                    # ④ 사진 안에 들어가면
            i, j = rng.integers(0, H - h + 1), rng.integers(0, W - w + 1)   #    위치를 무작위로 정하고 끝
            break
    else: i, j, h, w = 0, 0, H, W                                        # ⑤ 10번 다 실패하면 사진 전체
    out = pil.resize((W, H), Image.BILINEAR, box=(j, i, j + w, i + h))   # ⑥ 잘라서 원래 크기로 (쌍선형 보간)
```

| 번호 | 쉬운 말 |
|---|---|
| ① | 자를 넓이를 정한다 |
| ② | 가로세로 비율을 정한다. 로그를 쓰는 이유: 3/4(세로로 김)과 4/3(가로로 김)이 **같은 확률**로 나오게 하려고 |
| ③ | 넓이 = 가로 × 세로, 비율 = 가로 ÷ 세로 → 두 식을 풀면 가로 = √(넓이×비율), 세로 = √(넓이÷비율) |
| ④ | 사진보다 크면 다시 뽑는다 |
| ⑤ | `for ... else`: for가 `break` 없이 끝났을 때만 else가 실행된다 |
| ⑥ | PIL의 `resize(box=...)`가 자르기와 늘리기를 한 번에 한다 |

슬라이드 24쪽의 "zoom + shift와 비슷"하다는 말은, 잘라서 늘리는 것이 **확대 + 이동**과 같은 효과이기 때문이다. 다만 가로세로 비율이 바뀔 수 있다는 점이 다르다.

#### 자기 점검

```python
assert np.allclose(hsv_to_rgb(rgb_to_hsv(small)), small, atol=1e-5), "RGB->HSV->RGB는 원래대로"
assert np.allclose(color_jitter(small, rng, 0, 0, 0, 0)[0], small, atol=1e-5), "변화 폭 0이면 원본"
assert np.allclose(random_resized_crop(small, rng, (1, 1), (1, 1))[0], small, atol=1 / 255), "전체를 자르면 원본"
```

"아무것도 안 하는 설정이면 원본이 나와야 한다"를 검사한다. 하나라도 틀리면 프로그램이 멈춘다.

#### 결과 그리기

```python
fig, axes = plt.subplots(3, 5, figsize=(17, 9.5))     # 3행 5열 = 15칸
for ax in axes.flat: ax.axis("off")                    # 눈금 숨기기 (남는 칸도 깨끗하게)
for ax, (title, im) in zip(axes.flat, results):
    ax.imshow(np.clip(im, 0, 1)); ax.set_title(title)
```

* `rng = np.random.default_rng(0)`로 씨앗을 고정했다. 그래서 **몇 번을 실행해도 같은 결과**가 나온다. 다른 결과를 보고 싶으면 0을 다른 숫자로 바꾼다.

---

## 부록. 자주 만나는 오류

| 오류 메시지 | 원인 | 해결 |
|---|---|---|
| `ModuleNotFoundError: No module named 'torch'` | 라이브러리 미설치 | 0-1의 설치 명령 실행 |
| `DLL load failed while importing _multiarray_umath` | 파이썬이 시험판(예: 3.13.0a5) | 정식판 파이썬 설치 후 라이브러리 재설치 |
| `FileNotFoundError: _res.npy` | `make_images.py`를 먼저 실행함 | `step4_compare.py`부터 실행 |
| 그림의 한글이 □□로 나옴 | 한글 글꼴 없음 | `font.family`를 설치된 한글 글꼴로 변경 (macOS: `AppleGothic`) |
| `FileNotFoundError: ...input.png` | 사진 경로가 틀림 | `python augment_demo.py 사진경로` 로 직접 지정 |
