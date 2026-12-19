"""공통: Fashion-MNIST 를 NumPy 배열로 읽는다. 세 프레임워크가 '똑같은 데이터'를 쓰게 하는 것이 목적.
처음 한 번만 data/ 폴더에 내려받는다(torchvision 이 있으면 torchvision, 없으면 Keras 로).
"""
import gzip, os
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
CLASSES = ["티셔츠", "바지", "스웨터", "드레스", "코트", "샌들", "셔츠", "운동화", "가방", "앵클부츠"]


def _idx(name):
    """IDX 파일: 앞부분은 머리말(헤더), 뒤는 0~255 바이트가 줄줄이."""
    with gzip.open(os.path.join(ROOT, "FashionMNIST", "raw", name + ".gz")) as f:
        buf = f.read()
    if "images" in name:                                    # 머리말 16바이트 → (장수, 28, 28)
        return np.frombuffer(buf, np.uint8, offset=16).reshape(-1, 28, 28)
    return np.frombuffer(buf, np.uint8, offset=8)           # 머리말 8바이트 → (장수,)


def load():
    """(x_train, y_train), (x_test, y_test). x 는 0~1 실수(float32), y 는 0~9 정수."""
    if not os.path.exists(os.path.join(ROOT, "FashionMNIST", "raw", "t10k-labels-idx1-ubyte.gz")):
        try:
            from torchvision import datasets
            datasets.FashionMNIST(ROOT, train=True, download=True)
            datasets.FashionMNIST(ROOT, train=False, download=True)
        except ImportError:
            import keras
            (a, b), (c, d) = keras.datasets.fashion_mnist.load_data()
            return (a.astype(np.float32) / 255, b.astype(np.int64)), (c.astype(np.float32) / 255, d.astype(np.int64))
    out = []
    for split in ("train", "t10k"):
        x = _idx(f"{split}-images-idx3-ubyte").astype(np.float32) / 255      # ToTensor / (x/255) 와 같은 일
        y = _idx(f"{split}-labels-idx1-ubyte").astype(np.int64)
        out.append((x, y))
    return tuple(out)


if __name__ == "__main__":
    (xtr, ytr), (xte, yte) = load()
    assert xtr.shape == (60000, 28, 28) and xte.shape == (10000, 28, 28)
    assert xtr.min() == 0 and xtr.max() == 1 and set(np.unique(ytr)) == set(range(10))
    print("train", xtr.shape, "test", xte.shape, "라벨 예:", [CLASSES[i] for i in ytr[:5]])
