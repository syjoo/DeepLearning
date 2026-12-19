"""Step 2: 서비스의 입력 계약 = 전처리. 사용자는 28x28 흑백 파일만 보내지 않는다.
같은 시험 그림 1000장을 여러 모양의 '업로드 파일'로 바꿔 서비스(Predictor)에 넣고 정확도를 본다.
"""
import io
import numpy as np
from PIL import Image
from data import load
from inference import Predictor, BadInput, decode_image, MAX_BYTES
from common_test import png_bytes

M = Predictor()
(_, _), (xte, yte) = load()
N = 1000


def acc(make):
    ok = [M.predict_bytes(make(x))["prediction_index"] == y for x, y in zip(xte[:N], yte[:N])]
    return float(np.mean(ok))


print("== ① 같은 그림, 다른 파일 모양 (시험 1000장 정확도) ==")
base = float((M.predict_array(xte[:N]).argmax(1) == yte[:N]).mean())
print(f"{'배열을 바로 넣기 (기준)':<32}{base:.4f}")
for name, mk in [("28x28 흑백 PNG", lambda x: png_bytes(x)),
                 ("28x28 RGB(컬러) PNG", lambda x: png_bytes(x, rgb=True)),
                 ("112x112 로 키운 PNG", lambda x: png_bytes(x, size=112)),
                 ("512x512 로 키운 PNG", lambda x: png_bytes(x, size=512)),
                 ("흰 배경 (색 반전)", lambda x: png_bytes(x, invert=True))]:
    print(f"{name:<30}{acc(mk):.4f}")

print("\n== ② 반전을 서비스가 알아서 고치면? (모서리 평균이 밝으면 반전) ==")
def fix(raw):
    a = decode_image(raw)
    return 1 - a if np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]).mean() > 0.5 else a
ok = [int(M.predict_array(fix(png_bytes(x, invert=True))[None]).argmax()) == y for x, y in zip(xte[:N], yte[:N])]
print(f"흰 배경 + 자동 반전  {np.mean(ok):.4f}   (합성으로 뒤집은 그림에서만 확인했다. 실제 사진에는 통하지 않을 수 있는 임시방편이다)")

print("\n== ③ 이상한 입력은 어떻게 거부하나 ==")
big = io.BytesIO(); Image.new("L", (3000, 3000)).save(big, "PNG")
for name, raw in [("글자 'hello'", b"hello"), ("빈 파일", b""), ("3000x3000 그림", big.getvalue()), ("2 MB 초과", b"0" * (MAX_BYTES + 1)),
                  ("잘린 PNG", png_bytes(xte[0])[:40])]:
    try:
        M.predict_bytes(raw); print(f"{name:<16}통과 (!)")
    except BadInput as e:
        print(f"{name:<16}거부: {e}")
