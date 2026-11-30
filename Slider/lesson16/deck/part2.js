// 2교시: 같은 분류기를 NumPy → PyTorch → Keras
const { C } = require("./lib");
const { img, F, table } = require("./helpers");

module.exports = function part2(d, pres) {
  d.section("2교시", "같은 문제를 세 가지로", "Fashion-MNIST · 수식 다섯 개 · NumPy 구현 · PyTorch · Keras", "2교시 시작. 하나의 모델을 세 번 만든다. 먼저 NumPy 로 속을 이해하고, 그다음 프레임워크가 어느 부분을 가져가는지 본다.");

  {
    const s = d.slide("사례: Fashion-MNIST 옷 분류", { tag: "2교시 · 데이터" });
    img(s, "fashion_samples", 0.6, 1.45, 8.6);
    d.card(s, { x: 9.5, y: 1.45, w: 3.2, h: 3.8, fill: C.tealL, title: "데이터", tColor: C.teal, size: 16, body: "28×28 흑백 그림\n클래스 10개\n훈련 60,000장\n테스트 10,000장\n픽셀 0~255 → 0~1 로 나눈다" });
    d.text(s, "목표: 그림 한 장을 넣으면 10개 중 어느 옷인지 맞힌다. 세 구현 모두 data.py 의 같은 NumPy 배열을 쓴다.", { x: 0.6, y: 5.65, w: 12.1, h: 0.8, size: 17 });
  }

  {
    const s = d.slide("모델 구조: 784 → 128 → 10", { tag: "2교시 · 모델" });
    const b = [["그림\n28×28", C.purpleL], ["Flatten\n784", C.gray], ["Linear\n128", C.tealL], ["ReLU\n128", C.orangeL], ["Linear\n10 (점수)", C.tealL]];
    b.forEach((t, i) => {
      d.box(s, t[0], { x: 0.6 + i * 2.5, y: 1.8, w: 2.0, h: 1.2, fill: t[1], size: 18, bold: true });
      if (i < 4) d.arrow(s, 2.65 + i * 2.5, 2.4, 3.05 + i * 2.5, 2.4);
    });
    table(s, ["층", "파라미터 계산", "개수"], [
      ["첫 번째 Linear", "가중치 784×128 + 편향 128", "100,480"],
      ["두 번째 Linear", "가중치 128×10 + 편향 10", "1,290"],
      [{ text: "합계", options: { bold: true } }, "Flatten 과 ReLU 는 학습할 값이 없다", { text: "101,770", options: { bold: true } }],
    ], { x: 0.6, y: 3.5, w: 12.1, colW: [3.0, 6.6, 2.5], fontSize: 17, rowH: 0.65 });
    d.text(s, "NumPy·PyTorch·Keras 세 코드 모두 파라미터 수가 101,770 으로 출력된다.", { x: 0.6, y: 6.25, w: 12.1, h: 0.5, size: 16, color: C.muted });
  }

  {
    const s = d.slide("수식 ①②: Linear 와 ReLU", { tag: "2교시 · 수식" });
    F(d, s, "z = x·W + b", { x: 0.6, y: 1.5, w: 5.9, h: 0.85, size: 28, fill: C.tealL });
    F(d, s, "h = max(0, z)", { x: 6.8, y: 1.5, w: 5.9, h: 0.85, size: 28, fill: C.orangeL });
    d.card(s, { x: 0.6, y: 2.65, w: 5.9, h: 2.4, title: "Linear = 항목별 점수 매기기", size: 16, body: "입력마다 중요도(W)를 곱해 모두 더하고 기본점수(b)를 더한다.\n784개 입력 → 128개의 서로 다른 점수표" });
    d.card(s, { x: 6.8, y: 2.65, w: 5.9, h: 2.4, title: "ReLU = 음수는 0", tColor: C.orange, size: 16, body: "양수는 그대로, 음수는 꺼 버린다.\n이것이 없으면 층을 아무리 쌓아도 직선 하나와 같다." });
    F(d, s, "예: x=(1, 2), W=(3, −2), b=0.5  →  z = 3 − 4 + 0.5 = −0.5  →  h = 0", { x: 0.6, y: 5.4, w: 12.1, h: 0.9, size: 22 });
  }

  {
    const s = d.slide("수식 ③④: softmax 와 교차 엔트로피", { tag: "2교시 · 수식" });
    F(d, s, "p_k = e^(s_k) / Σ_j e^(s_j)        L = − log p_정답", { x: 0.6, y: 1.5, w: 12.1, h: 0.9, size: 26, fill: C.tealL });
    table(s, ["클래스", "점수 s", "e^s", "확률 p"], [
      ["0 (정답)", "2", "7.39", "0.665"],
      ["1", "1", "2.72", "0.245"],
      ["2", "0", "1.00", "0.090"],
    ], { x: 0.6, y: 2.7, w: 7.2, colW: [2.4, 1.6, 1.6, 1.6], fontSize: 17, rowH: 0.6 });
    d.card(s, { x: 8.1, y: 2.7, w: 4.6, h: 2.4, fill: C.greenL, title: "손실 읽기", tColor: C.green, size: 16, body: "L = −log 0.665 = 0.408\n정답 확률이 1에 가까우면 손실은 0에 가깝고, 0에 가까우면 손실이 커진다." });
    d.bullets(s, [
      { t: "점수(logits)를 그대로 손실에 넣는다: CrossEntropyLoss / from_logits=True 가 softmax 를 안에서 계산한다", b: true },
      "softmax 를 직접 한 번 더 넣으면 학습이 둔해진다 (실습 문제 3)",
    ], { x: 0.6, y: 5.45, w: 12.1, h: 1.3, size: 16 });
  }

  {
    const s = d.slide("수식 ⑤: 역전파와 갱신", { tag: "2교시 · 수식" });
    F(d, s, "∂L/∂s = p − 정답        ∂L/∂W = (입력)ᵀ · (뒤에서 온 기울기)", { x: 0.6, y: 1.5, w: 12.1, h: 0.9, size: 22, fill: C.purpleL });
    F(d, s, "새 W = 옛 W − 학습률 × 기울기     (Adam 은 기울기를 평균·보정해 사용)", { x: 0.6, y: 2.6, w: 12.1, h: 0.9, size: 22, fill: C.orangeL });
    d.card(s, { x: 0.6, y: 3.8, w: 5.9, h: 2.9, fill: C.tealL, title: "비유: 책임 거꾸로 묻기", tColor: C.teal, size: 16, body: "틀린 정도(손실)를 출력에서 입력 쪽으로 전달한다. '너는 얼마나 책임이 있니?' 를 층마다 계산한다. 이 규칙이 연쇄 법칙이다." });
    d.card(s, { x: 6.8, y: 3.8, w: 5.9, h: 2.9, fill: C.greenL, title: "p − 정답 의 뜻", tColor: C.green, size: 16, body: "p = (0.665, 0.245, 0.090), 정답 = (1, 0, 0)\n기울기 = (−0.335, 0.245, 0.090)\n정답 점수는 올리고(음의 기울기) 나머지는 내린다." });
  }

  {
    const s = d.slide("Step 2 (NumPy) ①: 순전파와 손실", { tag: "2교시 · 실습 step2_mlp_numpy.py" });
    d.code(s, [
      "def forward(p, x):",
      "    a = x.reshape(len(x), -1)          # ① Flatten",
      "    z = a @ p[\"W1\"] + p[\"b1\"]          # ② Linear",
      "    h = np.maximum(z, 0)               # ③ ReLU",
      "    s = h @ p[\"W2\"] + p[\"b2\"]          # ④ 점수",
      "    return s, (a, z, h)",
      "",
      "def loss_fn(s, y):",
      "    s = s - s.max(axis=1, keepdims=True)      # 넘침 방지",
      "    logp = s - np.log(np.exp(s).sum(axis=1, keepdims=True))",
      "    n = len(y)",
      "    loss = -logp[np.arange(n), y].mean()",
      "    g = np.exp(logp)                          # 확률",
      "    g[np.arange(n), y] -= 1                   # 확률 − 정답",
      "    return loss, g / n",
    ], { x: 0.6, y: 1.45, w: 8.6, h: 5.2, size: 12, title: "step2_mlp_numpy.py" });
    d.explain(s, ["x: (묶음, 28, 28)", "중간값을 돌려주는 이유: 역전파에서 다시 쓴다", "가장 큰 점수를 빼도 확률은 같다", "평균 손실이므로 기울기도 묶음 크기로 나눈다"], { x: 9.5, y: 1.45, w: 3.3, h: 5.2 });
  }

  {
    const s = d.slide("Step 2 (NumPy) ②: 역전파와 Adam", { tag: "2교시 · 실습 step2_mlp_numpy.py" });
    d.code(s, [
      "def backward(p, cache, g):",
      "    a, z, h = cache",
      "    gh = g @ p[\"W2\"].T             # h 까지 전달",
      "    gz = gh * (z > 0)              # ReLU: 켜진 칸만 통과",
      "    return {\"W2\": h.T @ g,  \"b2\": g.sum(0),",
      "            \"W1\": a.T @ gz, \"b1\": gz.sum(0)}",
      "",
      "# Adam.step 안에서, 파라미터 k 마다",
      "m = b1 * m + (1 - b1) * g          # 기울기의 이동 평균",
      "v = b2 * v + (1 - b2) * g ** 2     # 제곱의 이동 평균",
      "mh = m / (1 - b1 ** t)             # 편향 보정",
      "vh = v / (1 - b2 ** t)",
      "p -= lr * mh / (np.sqrt(vh) + eps)",
    ], { x: 0.6, y: 1.45, w: 8.6, h: 4.5, size: 13, title: "step2_mlp_numpy.py (간추림)" });
    d.explain(s, ["loss.backward() 가 하는 일을 손으로", "optimizer.step() 이 하는 일", "그래디언트 검사: 수치 미분과 상대오차 4.0×10⁻⁹ → 역전파가 맞다"], { x: 9.5, y: 1.45, w: 3.3, h: 4.5 });
    d.text(s, "프레임워크를 쓰면 backward 는 한 줄도 쓰지 않는다. 층이 바뀌어도 자동으로 따라온다.", { x: 0.6, y: 6.2, w: 12.1, h: 0.5, size: 16, bold: true, color: C.teal });
  }

  {
    const s = d.slide("Step 2 (NumPy) ③: 훈련 루프 = model.fit 의 속", { tag: "2교시 · 실습 step2_mlp_numpy.py" });
    d.code(s, [
      "for ep in range(epochs):",
      "    order = rng.permutation(len(x))        # 섞기",
      "    for i in range(0, len(x), batch):      # 묶음",
      "        j = order[i:i + batch]",
      "        s, cache = forward(p, x[j])        # 순전파",
      "        loss, g = loss_fn(s, y[j])         # 손실",
      "        opt.step(p, backward(p, cache, g)) # 역전파+갱신",
    ], { x: 0.6, y: 1.45, w: 7.4, h: 2.8, size: 13, title: "fit()" });
    d.code(s, [
      "파라미터 수: 101770",
      "Epoch 1  loss 0.5491",
      "Epoch 2  loss 0.4063",
      "Epoch 3  loss 0.3642",
      "Epoch 4  loss 0.3346",
      "Epoch 5  loss 0.3163",
      "테스트 정확도 86.68%",
    ], { x: 8.3, y: 1.45, w: 4.4, h: 2.8, size: 14, title: "실행 결과" });
    d.bullets(s, [
      { t: "라이브러리 없이 약 10초(이 컴퓨터 CPU) 만에 86.68%", b: true },
      "한 에폭 = 60,000 ÷ 64 → 938번 갱신 (마지막 묶음은 32장)",
      "에폭 손실은 표본 수로 가중 평균한다. 교재처럼 묶음 평균의 평균을 내면 작은 마지막 묶음이 조금 더 크게 반영된다",
    ], { x: 0.6, y: 4.6, w: 12.1, h: 2.1, size: 17 });
  }

  {
    const s = d.slide("Step 3 (PyTorch) ①: 모델과 데이터", { tag: "2교시 · 실습 step3_torch.py" });
    d.code(s, [
      "class Net(nn.Module):",
      "    def __init__(self):",
      "        super().__init__()",
      "        self.net = nn.Sequential(",
      "            nn.Flatten(), nn.Linear(784, 128),",
      "            nn.ReLU(),    nn.Linear(128, 10))",
      "    def forward(self, x):",
      "        return self.net(x)          # 점수(logits)",
      "",
      "ds = TensorDataset(torch.from_numpy(x), torch.from_numpy(y))",
      "loader = DataLoader(ds, batch_size=64, shuffle=True)",
      "device = \"cuda\" if torch.cuda.is_available() else \"cpu\"",
      "model = Net().to(device)",
    ], { x: 0.6, y: 1.45, w: 8.6, h: 4.8, size: 13, title: "step3_torch.py" });
    d.explain(s, ["모델 = 클래스. 층은 __init__ 에, 계산 순서는 forward 에", "forward 안에서는 보통의 파이썬 (if, for, print)", "DataLoader 가 섞기와 묶음을 담당", "모델과 데이터를 같은 장치로"], { x: 9.5, y: 1.45, w: 3.3, h: 4.8 });
    d.text(s, "교재처럼 torchvision.datasets.FashionMNIST + ToTensor() 를 써도 같다. 여기서는 비교를 위해 NumPy 배열을 공유했다.", { x: 0.6, y: 6.4, w: 12.1, h: 0.4, size: 13, color: C.muted });
  }

  {
    const s = d.slide("Step 3 (PyTorch) ②: 훈련 루프 다섯 줄", { tag: "2교시 · 실습 step3_torch.py" });
    d.code(s, [
      "opt = torch.optim.Adam(model.parameters(), lr=1e-3)",
      "loss_fn = nn.CrossEntropyLoss()",
      "for ep in range(5):",
      "    model.train()                     # 학습 모드",
      "    for x, y in loader:",
      "        x, y = x.to(device), y.to(device)",
      "        loss = loss_fn(model(x), y)   # 순전파 + 손실",
      "        opt.zero_grad()               # 기울기 지우기",
      "        loss.backward()               # 역전파",
      "        opt.step()                    # 갱신",
    ], { x: 0.6, y: 1.45, w: 8.0, h: 3.8, size: 14, title: "step3_torch.py" });
    table(s, ["PyTorch", "NumPy 에서는"], [
      ["model(x)", "forward"],
      ["loss_fn", "loss_fn"],
      ["zero_grad", "(매번 새로 계산)"],
      ["backward", "backward"],
      ["step", "Adam.step"],
    ], { x: 8.9, y: 1.45, w: 3.8, colW: [1.8, 2.0], fontSize: 14, rowH: 0.55 });
    d.bullets(s, [
      { t: "backward() 는 기울기를 '덮어쓰지 않고 더한다' → zero_grad() 를 잊으면 안 된다 (실습 문제 4)", b: true },
      "손실을 먼저 구하고 zero_grad 를 해도 괜찮다. backward 앞이기만 하면 된다",
    ], { x: 0.6, y: 5.5, w: 12.1, h: 1.25, size: 16 });
  }

  {
    const s = d.slide("Step 3 (PyTorch) ③: 평가", { tag: "2교시 · 실습 step3_torch.py" });
    d.code(s, [
      "@torch.inference_mode()          # 기울기 기록 끄기",
      "def evaluate(model, loader, device):",
      "    model.eval()                 # 평가 모드",
      "    correct = total = 0",
      "    for x, y in loader:",
      "        x, y = x.to(device), y.to(device)",
      "        correct += (model(x).argmax(1) == y).sum().item()",
      "        total += len(y)",
      "    return correct / total",
    ], { x: 0.6, y: 1.45, w: 8.0, h: 3.4, size: 13, title: "step3_torch.py" });
    d.code(s, ["CPU: 86.44%  (약 9초)", "GPU: 86.35%  (약 8초)"], { x: 8.9, y: 1.45, w: 3.8, h: 1.4, size: 15, title: "실행 결과" });
    d.bullets(s, [
      { t: "train()/eval() 은 Dropout·BatchNorm 의 동작을 바꾼다. 이 모델에는 없지만 습관으로 쓴다", b: true },
      "교재의 torch.max(outputs.data, 1) 대신 argmax(1) 사용 (.data 는 옛 방식)",
      "작은 모델은 GPU 이득이 거의 없다: 데이터를 옮기고 묶는 시간이 계산보다 크다 (GPU 실행은 PyTorch 2.5.1, CPU 는 2.15)",
    ], { x: 0.6, y: 5.05, w: 12.1, h: 1.75, size: 16 });
  }

  {
    const s = d.slide("Step 4 (Keras): 같은 모델, 훨씬 짧게", { tag: "2교시 · 실습 step4_keras.py" });
    d.code(s, [
      "model = keras.Sequential([",
      "    keras.Input(shape=(28, 28)),",
      "    keras.layers.Flatten(),",
      "    keras.layers.Dense(128, activation=\"relu\"),",
      "    keras.layers.Dense(10),                    # logits",
      "])",
      "model.compile(",
      "    optimizer=keras.optimizers.Adam(1e-3),",
      "    loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True),",
      "    metrics=[\"accuracy\"])",
      "model.fit(x_train, y_train, batch_size=64, epochs=5)",
      "model.evaluate(x_test, y_test)    # 교재에는 없던 줄",
    ], { x: 0.6, y: 1.45, w: 8.8, h: 4.4, size: 13, title: "step4_keras.py" });
    d.explain(s, ["Sequential: 층을 순서대로 쌓기", "compile: 옵티마이저·손실·지표 정하기", "fit: 섞기·묶음·역전파·갱신을 한 줄로", "Sparse: 정답이 원-핫이 아니라 정수"], { x: 9.7, y: 1.45, w: 3.1, h: 4.4 });
    d.text(s, "실행 결과: 테스트 정확도 87.13%, 학습 약 6초 (TensorFlow 2.21, CPU)", { x: 0.6, y: 6.15, w: 12.1, h: 0.5, size: 17, bold: true, color: C.teal });
  }

  {
    const s = d.slide("교재 TensorFlow 코드에서 보완한 두 곳", { tag: "2교시 · 원본 보완" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 3.5, fill: C.redL, title: "교재 (Listing 16.2)", tColor: C.red, size: 16, body: "(train_x, train_y), _ = ...load_data()\n→ 테스트 데이터를 버린다. 평가가 없어 PyTorch 코드와 비교할 수 없다.\n\nFlatten(input_shape=(28, 28))\n→ Keras 3 에서 경고가 난다." });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 3.5, fill: C.greenL, title: "이 자료", tColor: C.green, size: 16, body: "(x_train, y_train), (x_test, y_test)\nmodel.evaluate(x_test, y_test)\n\nkeras.Input(shape=(28, 28)) 를 첫 줄에 둔다." });
    d.code(s, ["UserWarning: Do not pass an `input_shape`/`input_dim` argument to a layer. ..."], { x: 0.6, y: 5.4, w: 12.1, h: 0.8, size: 13 });
    d.text(s, "같은 조건에서 훈련하고, 같은 테스트 데이터로 재야 '비교'가 된다.", { x: 0.6, y: 6.35, w: 12.1, h: 0.45, size: 16, color: C.muted });
  }

  {
    const s = d.slide("나란히 보기: 누가 무엇을 하는가", { tag: "2교시 · 비교" });
    table(s, ["단계", "NumPy (직접)", "PyTorch", "Keras"], [
      ["모델 정의", "가중치 배열 + forward", "nn.Module 클래스", "Sequential([...])"],
      ["손실", "loss_fn 작성", "nn.CrossEntropyLoss()", "compile(loss=...)"],
      ["역전파", "backward 작성", "loss.backward()", "fit 안에서 자동"],
      ["갱신", "Adam 작성", "opt.step()", "fit 안에서 자동"],
      ["섞기·묶음", "permutation + 슬라이싱", "DataLoader", "fit(batch_size=...)"],
      ["평가", "argmax 비교", "eval + inference_mode", "evaluate"],
      ["진행 표시", "print", "print", "자동 출력"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [2.2, 3.4, 3.4, 3.1], fontSize: 15, rowH: 0.56 });
    d.text(s, "아래로 갈수록 '내가 쓰는 코드'는 같고 오른쪽으로 갈수록 줄어든다. 대신 바꾸고 싶을 때 손댈 곳을 알아야 한다.", { x: 0.6, y: 6.25, w: 12.1, h: 0.55, size: 15, color: C.muted });
  }
};
