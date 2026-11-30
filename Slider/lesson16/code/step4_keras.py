"""Step 4. 같은 문제를 TensorFlow(Keras 3) 로 (교재 Listing 16.2 보완: 입력 선언·테스트 평가 추가).
실행: python step4_keras.py           (pip install tensorflow)
"""
import time
import numpy as np
import tensorflow as tf
import keras
from data import load


def make_model():
    model = keras.Sequential([
        keras.Input(shape=(28, 28)),                    # Keras 3 권장: 입력 모양은 Input 으로
        keras.layers.Flatten(),
        keras.layers.Dense(128, activation="relu"),
        keras.layers.Dense(10),                         # 점수(logits): softmax 없음
    ])
    model.compile(optimizer=keras.optimizers.Adam(1e-3),
                  loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True),
                  metrics=["accuracy"])
    return model


if __name__ == "__main__":
    keras.utils.set_random_seed(0)
    print("tensorflow", tf.__version__, "| keras", keras.__version__, "| GPU:", len(tf.config.list_physical_devices("GPU")))
    (xtr, ytr), (xte, yte) = load()
    model = make_model()
    print("파라미터 수:", model.count_params())
    t0 = time.time()
    h = model.fit(xtr, ytr, batch_size=64, epochs=5, verbose=2)      # 훈련 루프 전체가 이 한 줄
    sec = time.time() - t0
    loss, acc = model.evaluate(xte, yte, batch_size=1000, verbose=0)  # 교재에는 없던 테스트 평가
    print(f"테스트 정확도 {acc * 100:.2f}%   (학습 {sec:.1f}s)")
    assert acc > 0.85
    np.save("_keras.npy", {"hist": h.history["loss"], "acc": acc, "sec": sec, "tf": tf.__version__, "keras": keras.__version__})
    model.save("_model.keras")
