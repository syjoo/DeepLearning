"""실습 공통: 시험 그림을 PNG 바이트로 바꾸는 작은 도구."""
import io
import numpy as np
from PIL import Image


def png_bytes(x, size=28, invert=False, rgb=False):
    """x: (28,28) 0~1 → PNG 바이트. size 를 키우면 '큰 사진', invert 는 '흰 배경', rgb 는 컬러 파일."""
    a = (x * 255).round().astype(np.uint8)
    if invert:
        a = 255 - a
    im = Image.fromarray(a, "L")
    if size != 28:
        im = im.resize((size, size), Image.BICUBIC)
    if rgb:
        im = im.convert("RGB")
    b = io.BytesIO()
    im.save(b, "PNG")
    return b.getvalue()
