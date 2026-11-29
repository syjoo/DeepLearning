"""Step 5. TensorFlow 에서도 훈련 루프를 직접 쓸 수 있다: GradientTape + @tf.function.
실행: python step5_keras_custom_loop.py
"""
import time
import numpy as np
import tensorflow as tf
import keras
from data import load
from step4_keras import make_model


def make_step(model, opt, loss_fn, compiled):
    def step(x, y):
        with tf.GradientTape() as tape:                 # 테이프에 계산 과정을 녹화
            loss = loss_fn(y, model(x, training=True))  # 순서 주의: (정답, 예측)  ← PyTorch 는 (예측, 정답)
        grads = tape.gradient(loss, model.trainable_variables)      # = loss.backward()
        opt.apply_gradients(zip(grads, model.trainable_variables))  # = opt.step()  (zero_grad 불필요)
        return loss
    return tf.function(step) if compiled else step      # tf.function: 파이썬 함수 → 그래프


def epoch(step, ds):
    t0, losses = time.time(), []
    for x, y in ds:
        losses.append(float(step(x, y)))
    return float(np.mean(losses)), time.time() - t0


if __name__ == "__main__":
    # (1) tf.function 은 '처음 호출'에만 파이썬 코드를 읽어 그래프를 만든다
    traced = []

    @tf.function
    def f(x):
        traced.append(1)                                # 파이썬 부작용: 녹화할 때만 실행
        print("  (파이썬 print: 녹화 중!)", x)
        if tf.reduce_sum(x) > 0:                        # AutoGraph 가 tf.cond 로 바꿔 준다
            return x + 1
        return x - 1

    for v in ([1.0, 2.0], [3.0, 4.0], [-5.0, 1.0]):
        print(f(tf.constant(v)).numpy())
    n_same = len(traced)
    f(tf.constant([1.0, 2.0, 3.0]))                     # 모양이 달라지면 다시 녹화
    print(f"같은 모양 3번 호출 → 녹화 {n_same}번,  새 모양 → 총 {len(traced)}번")
    assert n_same == 1 and len(traced) == 2

    # (2) 같은 훈련 루프를 즉시 실행과 그래프로 비교
    (xtr, ytr), (xte, yte) = load()
    ds = tf.data.Dataset.from_tensor_slices((xtr[:12800], ytr[:12800])).batch(64)
    result = {}
    for name, compiled in (("eager", False), ("tf.function", True)):
        keras.utils.set_random_seed(0)
        model = make_model()
        step = make_step(model, keras.optimizers.Adam(1e-3), keras.losses.SparseCategoricalCrossentropy(from_logits=True), compiled)
        epoch(step, ds)                                 # 준비 운동(첫 녹화 시간 제외)
        loss, sec = epoch(step, ds)
        result[name] = sec
        print(f"{name:12s} loss {loss:.4f}   {sec:.2f}s / 200 step")
    print(f"그래프가 {result['eager'] / result['tf.function']:.1f}배 빠름 (이 컴퓨터, CPU)")
    np.save("_tffunc.npy", result)
