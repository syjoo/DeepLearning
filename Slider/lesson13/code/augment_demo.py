"""input.png에 Lesson 13의 증강 기법을 하나씩 적용해 결과를 한 장에 보여 준다.
알고리즘은 슬라이드(step1_transforms.py, step5_advanced.py)와 같다.
  - 뒤집기·회전·이동·확대·밝기·대비·노이즈: step1_transforms.py의 함수를 그대로 쓴다.
  - Cutout·Mixup·CutMix: step5_advanced.py의 식을 이미지 1장(NumPy)용으로 옮겼다.
  - Color Jitter·Crop & Resize: 슬라이드에 코드가 없어 torchvision의 일반적인 방식(ColorJitter, RandomResizedCrop)을 따랐다.
컬러 사진(H, W, 3)은 회전·이동·확대를 채널(R, G, B)마다 따로 적용한다.

실행: python augment_demo.py [입력 그림] [Mixup·CutMix에 섞을 그림]
  기본값: ../input.png, 섞을 그림이 없으면 입력을 위아래로 뒤집은 그림을 쓴다.
결과: augment_demo.png 로 저장하고 창으로도 보여 준다.
"""
import os, sys
import numpy as np
import matplotlib.pyplot as plt
from PIL import Image
from step1_transforms import flip_h, rotate, shift, zoom, brightness_contrast, add_noise

plt.rcParams.update({"font.family": "Malgun Gothic", "axes.unicode_minus": False})
HERE = os.path.dirname(os.path.abspath(__file__))

def read(path, size=None):
    """그림을 0~1 실수 배열 (H, W, 3)로 읽는다. size=(W, H)를 주면 그 크기로 맞춘다."""
    im = Image.open(path).convert("RGB")
    if size: im = im.resize(size)
    return np.asarray(im, np.float32) / 255

def per_channel(f, img, *args):
    """step1의 좌표 변환은 흑백(2차원)용이라 R, G, B 채널마다 따로 돌려 다시 합친다."""
    return np.stack([f(img[..., k], *args) for k in range(img.shape[2])], -1)

# ---- step5_advanced.py의 Cutout / Mixup / CutMix를 이미지 1장용으로 옮긴 것 ----
def cutout(x, size, rng):
    """무작위 위치의 size x size 사각형을 0(검정)으로 지운다 (레이블은 그대로)"""
    x = x.copy(); h, w = x.shape[:2]
    cy, cx = rng.integers(0, h), rng.integers(0, w)
    x[max(0, cy - size // 2):cy + size // 2 + 1, max(0, cx - size // 2):cx + size // 2 + 1] = 0
    return x

def mixup(x1, x2, rng, alpha=0.4):
    """두 그림을 lam : (1-lam) 로 섞는다.  lam ~ Beta(alpha, alpha)"""
    lam = float(rng.beta(alpha, alpha))
    return lam * x1 + (1 - lam) * x2, lam

def cutmix(x1, x2, rng, alpha=1.0):
    """x1의 일부를 x2의 같은 위치 조각으로 바꾸고, lam = x1이 남은 넓이 비율"""
    lam = float(rng.beta(alpha, alpha)); h, w = x1.shape[:2]
    ch, cw = int(h * (1 - lam) ** .5), int(w * (1 - lam) ** .5)          # 조각 크기: 넓이가 (1-lam)이 되도록
    cy, cx = rng.integers(h), rng.integers(w)
    y0, y1, x0, x1_ = max(cy - ch // 2, 0), min(cy + ch // 2, h), max(cx - cw // 2, 0), min(cx + cw // 2, w)
    x = x1.copy(); x[y0:y1, x0:x1_] = x2[y0:y1, x0:x1_]
    return x, 1 - (y1 - y0) * (x1_ - x0) / (h * w)                       # 실제로 남은 원본의 넓이 비율

# ---- 슬라이드에 코드가 없던 두 기법: torchvision의 일반적인 방식(ColorJitter, RandomResizedCrop)을 NumPy로 ----
def gray(img):
    """사람 눈이 느끼는 밝기(흑백 값). torchvision과 같은 가중치"""
    return img[..., 0] * 0.299 + img[..., 1] * 0.587 + img[..., 2] * 0.114

def rgb_to_hsv(img):
    """RGB -> HSV (색조 h, 채도 s, 명도 v, 모두 0~1)"""
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    mx, mn = img.max(-1), img.min(-1); d = mx - mn
    safe = np.where(d == 0, 1, d)                                         # 0으로 나누기 방지
    h = np.where(mx == r, ((g - b) / safe) % 6, np.where(mx == g, (b - r) / safe + 2, (r - g) / safe + 4))
    h = np.where(d == 0, 0, h) / 6                                        # 회색(색이 없음)이면 색조 0
    s = np.where(mx == 0, 0, d / np.where(mx == 0, 1, mx))
    return np.stack([h, s, mx], -1)

def hsv_to_rgb(hsv):
    """HSV -> RGB"""
    h, s, v = hsv[..., :1], hsv[..., 1:2], hsv[..., 2:]
    k = (np.array([5, 3, 1]) + h * 6) % 6                                 # R, G, B 각각의 색상환 위치
    return v - v * s * np.clip(np.minimum(k, 4 - k), 0, 1)

def color_jitter(img, rng, brightness=0.4, contrast=0.4, saturation=0.4, hue=0.1):
    """밝기·대비·채도·색조를 무작위로 조금씩 바꾼다. 네 가지를 적용하는 순서도 무작위.
    (주의: 슬라이드의 밝기는 '더하기'(+b)였지만, torchvision 방식은 '곱하기'(×b)다)"""
    b, c, s = (rng.uniform(1 - a, 1 + a) for a in (brightness, contrast, saturation))
    dh = rng.uniform(-hue, hue)
    def f_b(x): return np.clip(x * b, 0, 1)                                       # 밝기: 전체에 b를 곱함
    def f_c(x): m = gray(x).mean(); return np.clip((x - m) * c + m, 0, 1)         # 대비: 평균 밝기 기준으로 늘이고 줄임
    def f_s(x): g = gray(x)[..., None]; return np.clip(g + (x - g) * s, 0, 1)     # 채도: 흑백 그림 기준으로 늘이고 줄임
    def f_h(x): hsv = rgb_to_hsv(x); hsv[..., 0] = (hsv[..., 0] + dh) % 1; return hsv_to_rgb(hsv)  # 색조: 색상환을 dh만큼 돌림
    for k in rng.permutation(4): img = (f_b, f_c, f_s, f_h)[k](img)
    return img, (b, c, s, dh)

def random_resized_crop(img, rng, scale=(0.08, 1.0), ratio=(3 / 4, 4 / 3)):
    """넓이 비율 scale, 가로세로 비율 ratio 범위에서 무작위 영역을 잘라 원래 크기로 늘린다 (쌍선형 보간)"""
    H, W = img.shape[:2]
    for _ in range(10):                                                   # 그림 안에 들어가는 영역이 나올 때까지 최대 10번
        area = H * W * rng.uniform(*scale)
        r = np.exp(rng.uniform(np.log(ratio[0]), np.log(ratio[1])))      # 가로/세로 비율 (로그 눈금에서 고르게)
        w, h = int(round((area * r) ** .5)), int(round((area / r) ** .5))
        if 0 < w <= W and 0 < h <= H:
            i, j = rng.integers(0, H - h + 1), rng.integers(0, W - w + 1)  # 왼쪽 위 모서리
            break
    else: i, j, h, w = 0, 0, H, W                                         # 실패하면 그림 전체
    pil = Image.fromarray((img * 255).round().astype(np.uint8))
    out = pil.resize((W, H), Image.BILINEAR, box=(j, i, j + w, i + h))    # box 영역을 잘라 (W, H)로 늘린다
    return np.asarray(out, np.float32) / 255, (i, j, h, w)

def main():
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "input.png")
    img = read(src); h, w = img.shape[:2]
    other = read(sys.argv[2], (w, h)) if len(sys.argv) > 2 else img[::-1]   # 섞을 그림 (기본: 위아래 뒤집기)
    rng = np.random.default_rng(0)                                           # 매번 같은 결과가 나오도록 고정

    print("변환 중... (회전·이동·확대는 큰 그림에서 몇 초 걸린다)")
    mix, lam_m = mixup(img, other, rng)
    cm, lam_c = cutmix(img, other, rng)
    cj, cj_p = color_jitter(img, rng)
    rc, rc_p = random_resized_crop(img, rng)
    results = [
        ("원본", img),
        ("수평 뒤집기", flip_h(img)),
        ("회전 +30°", per_channel(rotate, img, 30)),
        ("이동 (아래 1/8, 오른쪽 1/8)", per_channel(shift, img, h // 8, w // 8)),
        ("확대 ×1.3", per_channel(zoom, img, 1.3)),
        ("축소 ×0.7", per_channel(zoom, img, 0.7)),
        ("밝기 +0.2", brightness_contrast(img, b=0.2)),
        ("대비 ×1.5", brightness_contrast(img, c=1.5)),
        ("노이즈 σ=0.15", add_noise(img, 0.15, rng)),
        ("Cutout (한 변 = 짧은 변의 1/3)", cutout(img, min(h, w) // 3, rng)),
        (f"Mixup λ={lam_m:.2f}", mix),
        (f"CutMix λ={lam_c:.2f} (남은 넓이)", cm),
        ("Color Jitter\n밝기×{:.2f} 대비×{:.2f} 채도×{:.2f} 색조{:+.2f}".format(*cj_p), cj),
        ("Crop & Resize\n(x={1}, y={0})에서 가로{3}×세로{2} 잘라 늘림".format(*rc_p), rc),
    ]

    # 자기 점검: 아무것도 안 하는 변환은 원본과 같아야 한다
    small = img[:40, :40]
    assert np.allclose(per_channel(rotate, small, 0), small, atol=1e-5)
    assert np.allclose(per_channel(zoom, small, 1), small, atol=1e-5)
    assert np.allclose(hsv_to_rgb(rgb_to_hsv(small)), small, atol=1e-5), "RGB->HSV->RGB는 원래대로"
    assert np.allclose(color_jitter(small, rng, 0, 0, 0, 0)[0], small, atol=1e-5), "변화 폭 0이면 원본"
    assert np.allclose(random_resized_crop(small, rng, (1, 1), (1, 1))[0], small, atol=1 / 255), "전체를 자르면 원본"
    assert 0 <= lam_c <= 1

    fig, axes = plt.subplots(3, 5, figsize=(17, 9.5))
    for ax in axes.flat: ax.axis("off")                                   # 남는 칸은 비워 둔다
    for ax, (title, im) in zip(axes.flat, results):
        ax.imshow(np.clip(im, 0, 1)); ax.set_title(title, fontsize=11)
    fig.suptitle("Lesson 13. 데이터 증강 기법 한눈에 보기", fontsize=15)
    fig.tight_layout()
    out = os.path.join(HERE, "augment_demo.png")
    fig.savefig(out, dpi=120, facecolor="white")
    print("저장:", out)
    plt.show()

if __name__ == "__main__":
    main()
