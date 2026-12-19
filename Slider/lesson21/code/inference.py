"""Lesson 21 공통: 서비스가 쓰는 '추론 코드'. 웹과 상관없는 순수 함수/클래스로 따로 둔다 (NumPy + PIL).
서버(http.server, FastAPI)는 이 Predictor 를 부르기만 한다. → 모델은 시작할 때 한 번만 읽는다.
"""
import io, json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
LABELS = ["T-shirt/top", "Trouser", "Pullover", "Dress", "Coat", "Sandal", "Shirt", "Sneaker", "Bag", "Ankle boot"]   # 원본 LABELS
MAX_BYTES = 2 * 1024 * 1024          # 업로드 한도 2 MB
MAX_PIXELS = 4_000_000               # 그림 한 장이 4백만 화소를 넘으면 거부 (압축 폭탄 방어)


class BadInput(ValueError):
    """사용자가 잘못 보낸 입력. HTTP 400 계열로 돌려줄 오류 (서버 잘못 500 과 구분)."""


class TooLarge(BadInput):
    """너무 큰 입력. HTTP 413."""


def decode_image(raw: bytes) -> np.ndarray:
    """업로드된 바이트 → (28, 28) float32 0~1.  원본 transform(Grayscale → Resize(28,28) → ToTensor) 과 같은 일."""
    if len(raw) > MAX_BYTES:
        raise TooLarge(f"파일이 너무 크다 ({len(raw)} B > {MAX_BYTES} B)")
    try:
        im = Image.open(io.BytesIO(raw))
        if im.width * im.height > MAX_PIXELS:                 # 화소 수는 해독 전에 헤더만 보고 알 수 있다
            raise TooLarge(f"그림이 너무 크다 ({im.width}x{im.height})")
        im = im.convert("L").resize((28, 28))                 # 흑백 → 28x28
    except BadInput:
        raise
    except Exception as e:                                    # 이미지가 아닌 파일, 깨진 파일
        raise BadInput(f"이미지를 읽을 수 없다: {type(e).__name__}") from e
    return np.asarray(im, dtype=np.float32) / 255             # ToTensor: 0~255 → 0~1


def softmax(s):
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


class Predictor:
    """가중치(weights.npz)와 설명서(manifest.json)를 읽어 두고, 요청마다 predict 만 부른다."""

    def __init__(self, folder=os.path.join(HERE, "model")):
        with open(os.path.join(folder, "manifest.json"), encoding="utf-8") as f:
            self.manifest = json.load(f)
        with np.load(os.path.join(folder, "weights.npz"), allow_pickle=False) as z:     # pickle 을 쓰지 않는다
            self.p = {k: z[k] for k in z.files}
        self.version = self.manifest["version"]

    def predict_array(self, x):
        """x: (B, 28, 28) → 확률 (B, 10)."""
        a = x.reshape(len(x), -1)
        h = np.maximum(a @ self.p["W1"] + self.p["b1"], 0)
        return softmax(h @ self.p["W2"] + self.p["b2"])

    def predict_bytes(self, raw: bytes) -> dict:
        """원본 /predict/ 가 돌려주는 JSON 과 같은 모양 + 모델 버전."""
        probs = self.predict_array(decode_image(raw)[None])[0]
        i = int(probs.argmax())
        return {"prediction_index": i, "label": LABELS[i], "confidence": round(float(probs[i]), 4), "model_version": self.version}
