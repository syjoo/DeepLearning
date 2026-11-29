"""Step 8. Keras 3 는 엔진(backend)을 바꿔 끼울 수 있다: 같은 Keras 코드가 TensorFlow 없이 PyTorch 위에서.
필요: pip install keras torch        실행: python step8_keras_backend.py
"""
import os
os.environ["KERAS_BACKEND"] = "torch"          # 반드시 import keras '전'에! ("tensorflow", "jax" 도 가능)

import numpy as np
import torch
import keras
from data import load

keras.utils.set_random_seed(0)
(xtr, ytr), (xte, yte) = load()
model = keras.Sequential([keras.Input((28, 28)), keras.layers.Flatten(),
                          keras.layers.Dense(128, activation="relu"), keras.layers.Dense(10)])
model.compile(optimizer=keras.optimizers.Adam(1e-3),
              loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True), metrics=["accuracy"])
model.fit(xtr, ytr, batch_size=64, epochs=1, verbose=0)
acc = model.evaluate(xte, yte, batch_size=1000, verbose=0)[1]
print("backend:", keras.backend.backend(), "| keras", keras.__version__)
print("모델은 torch.nn.Module 이기도 하다:", isinstance(model, torch.nn.Module))
print(f"1 에폭 테스트 정확도 {acc * 100:.2f}%")
assert keras.backend.backend() == "torch" and isinstance(model, torch.nn.Module) and acc > 0.80
