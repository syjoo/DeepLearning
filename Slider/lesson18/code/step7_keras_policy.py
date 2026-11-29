"""Step 7. Keras 의 혼합 정밀도: 정책(policy) 한 줄. 기본값이 무엇인지, 켜면 무엇이 바뀌는지 확인.
실행: python step7_keras_policy.py      (pip install tensorflow  또는  KERAS_BACKEND=torch 로 keras + torch)
"""
import keras

print("keras", keras.__version__, "| backend:", keras.backend.backend())
default = keras.mixed_precision.global_policy().name
print("기본 정책:", default)                                   # AMP 가 '기본'이 아니다
assert default == "float32"

keras.mixed_precision.set_global_policy("mixed_float16")      # GPU 가 BF16 을 지원하면 "mixed_bfloat16" 도 가능
model = keras.Sequential([
    keras.Input((28, 28)), keras.layers.Flatten(),
    keras.layers.Dense(128, activation="relu"),
    keras.layers.Dense(10),
    keras.layers.Activation("linear", dtype="float32"),     # 마지막 출력은 FP32 로 (손실 계산의 안정성)
])
for l in model.layers:
    print(f"  {l.name:12s} 계산 {l.compute_dtype:8s} 가중치 {l.variable_dtype}")
model.compile(optimizer="adam", loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True))
print("옵티마이저:", type(model.optimizer).__name__, "← compile 이 손실 스케일링을 자동으로 붙인다")
assert model.layers[1].compute_dtype == "float16" and model.layers[1].variable_dtype == "float32"
assert type(model.optimizer).__name__ == "LossScaleOptimizer"
keras.mixed_precision.set_global_policy("float32")            # 다른 코드에 영향이 없게 되돌린다
