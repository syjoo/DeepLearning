// 2교시: 파일 · 데이터 · 시간
const { C } = require("./lib");
const { img, F, table } = require("./helpers");

module.exports = function part2(d, pres) {
  d.section("2교시", "파일, 데이터, 그리고 시간", "파일이 사는 세 곳 · Drive 연결 · 업로드와 공유 · 데이터 읽기 속도 · 시간 재기", "2교시 시작. 1교시의 규칙(남길 것은 Drive)을 실제 코드로 옮기고, 무엇이 느린지 숫자로 잰다.");

  {
    const s = d.slide("파일이 사는 세 곳", { tag: "2교시 · 파일" });
    table(s, ["장소", "경로", "수명", "속도", "쓰임"], [
      ["런타임 로컬 디스크", "/content", "런타임이 끝나면 삭제", "빠름", "데이터, 임시 파일"],
      ["Google Drive", "/content/drive/MyDrive", "계속 남음", "느림 (네트워크)", "체크포인트, 기록, 결과"],
      ["내 컴퓨터", "(업로드/다운로드)", "계속 남음", "손으로 옮김", "작은 파일 주고받기"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [2.6, 3.0, 2.4, 1.9, 2.2], fontSize: 15, rowH: 0.7 });
    F(d, s, "데이터는 /content 로 복사해서 읽고,  결과는 Drive 에 쓴다", { x: 0.6, y: 4.6, w: 12.1, h: 0.9, size: 24, fill: C.greenL });
    d.text(s, "Drive 용량을 늘려도 Colab 가상 머신의 디스크는 늘어나지 않는다 (Google Colab FAQ).", { x: 0.6, y: 5.8, w: 12.1, h: 0.5, size: 15, color: C.muted });
  }

  {
    const s = d.slide("Google Drive 연결 (mount)", { tag: "2교시 · Drive" });
    d.code(s, [
      "from google.colab import drive",
      "drive.mount('/content/drive')          # 권한 허용 창이 뜬다",
      "",
      "SAVE = '/content/drive/MyDrive/lesson17'",
      "os.makedirs(SAVE, exist_ok=True)",
      "torch.save(ck, f'{SAVE}/ckpt.pth')     # 다음 세션에도 남는다",
    ], { x: 0.6, y: 1.45, w: 8.0, h: 3.0, size: 14, title: "Colab 셀" });
    d.explain(s, ["mount: Drive 를 폴더처럼 붙인다", "MyDrive = 내 드라이브의 맨 위", "런타임마다 다시 mount 해야 한다", "남의 노트북을 실행할 때는 Drive 권한을 주는 것이 맞는지 확인"], { x: 8.9, y: 1.45, w: 3.9, h: 3.0 });
    d.card(s, { x: 0.6, y: 4.75, w: 12.1, h: 2.0, fill: C.orangeL, title: "Drive 를 쓸 때 조심할 점", tColor: C.orange, size: 16, body: "Drive 에 쓴 파일은 바로 클라우드로 올라가지 않을 수 있다. 런타임을 끝내기 전에 drive.flush_and_unmount() 를 부르면 안전하다.\n작은 파일 수천 개를 Drive 에서 직접 읽으면 아주 느리다 (다음 실습)." });
  }

  {
    const s = d.slide("업로드 · 다운로드 · 공유", { tag: "2교시 · 파일" });
    d.code(s, [
      "from google.colab import files",
      "up = files.upload()                 # 내 PC → /content  (파일 선택 창)",
      "files.download('/content/model.pth')  # /content → 내 PC",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.6, size: 15, title: "Colab 셀" });
    d.card(s, { x: 0.6, y: 3.3, w: 3.9, h: 3.4, fill: C.tealL, title: "끌어다 놓기", tColor: C.teal, size: 15, body: "왼쪽 '파일' 창에 끌어다 놓아도 /content 에 올라간다.\n런타임이 끝나면 사라진다." });
    d.card(s, { x: 4.7, y: 3.3, w: 3.9, h: 3.4, fill: C.purpleL, title: "공유", tColor: C.purple, size: 15, body: "오른쪽 위 '공유' 버튼, 구글 문서와 같은 권한(보기/댓글/편집).\n공유되는 것은 노트북이지 런타임이 아니다." });
    d.card(s, { x: 8.8, y: 3.3, w: 3.9, h: 3.4, fill: C.greenL, title: "GitHub", tColor: C.green, size: 15, body: "colab.research.google.com/github/사용자/저장소/blob/브랜치/파일.ipynb\n로 바로 열 수 있다. '파일 > GitHub 에 사본 저장'도 있다." });
  }

  {
    const s = d.slide("비밀번호·API 키는 노트북에 쓰지 않는다", { tag: "2교시 · 보안" });
    d.code(s, [
      "API_KEY = \"sk-abc123...\"                  # ✗ 공유하는 순간 키도 공유된다",
      "",
      "from google.colab import userdata          # ✓ 왼쪽 '보안 비밀(열쇠)' 창에 등록",
      "API_KEY = userdata.get('MY_API_KEY')",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.0, size: 15 });
    d.bullets(s, [
      { t: "노트북은 출력까지 함께 저장·공유된다. print(API_KEY) 의 결과도 남는다", b: true },
      "GitHub 에 올린 노트북은 누구나 볼 수 있다",
      "Drive 를 mount 한 노트북을 남에게서 받았다면, 실행 전에 코드를 읽는다",
    ], { x: 0.6, y: 3.75, w: 12.1, h: 2.9, size: 18 });
  }

  {
    const s = d.slide("Step 6: 작은 파일 수천 개 vs 큰 파일 하나", { tag: "2교시 · 실습 step6_data_io.py" });
    d.code(s, [
      "for i in range(N):",
      "    np.save(f\"{d}/{i:05d}.npy\", x[i])       # 그림 한 장 = 파일 하나",
      "np.savez(\"_one_file.npz\", x=x, y=y[:N])     # 전부 = 파일 하나",
      "",
      "a = np.stack([np.load(f\"{d}/{i:05d}.npy\") for i in range(N)])",
      "b = np.load(\"_one_file.npz\")[\"x\"]",
      "assert np.array_equal(a, b)                 # 내용은 같다",
    ], { x: 0.6, y: 1.45, w: 8.3, h: 3.0, size: 13, title: "step6_data_io.py (간추림)" });
    d.explain(s, ["파일 하나를 열 때마다 '찾기·열기·닫기' 비용이 붙는다", "내용이 같아도 개수가 많으면 느리다"], { x: 9.2, y: 1.45, w: 3.6, h: 3.0 });
    d.code(s, ["파일 2000개 읽기 11.86s  vs  하나로 읽기 11.4ms  → 1045배   (강의자 PC, 로컬 디스크)"], { x: 0.6, y: 4.7, w: 12.1, h: 0.8, size: 14, title: "실행 결과" });
    d.text(s, "Drive 에서는 파일마다 네트워크를 거치므로 보통 더 느리다 (이 자료에서 Drive 속도는 재지 않았다). 숫자는 디스크·백신 프로그램에 따라 크게 다르다.", { x: 0.6, y: 5.75, w: 12.1, h: 0.9, size: 15, color: C.muted });
  }

  {
    const s = d.slide("Colab 의 데이터 규칙", { tag: "2교시 · 데이터" });
    ["Drive 에 zip 하나", "/content 로 복사", "압축 풀기", "학습"].forEach((t, i) => {
      d.box(s, t, { x: 0.6 + i * 3.1, y: 1.7, w: 2.6, h: 0.9, fill: [C.greenL, C.tealL, C.tealL, C.orangeL][i], size: 18, bold: true });
      if (i < 3) d.arrow(s, 3.25 + i * 3.1, 2.15, 3.65 + i * 3.1, 2.15);
    });
    d.code(s, ["!cp /content/drive/MyDrive/data/images.zip /content/", "!unzip -q /content/images.zip -d /content/data"], { x: 0.6, y: 3.0, w: 12.1, h: 1.2, size: 15 });
    d.bullets(s, [
      { t: "공개 데이터셋은 torchvision·Hugging Face 등에서 /content 로 바로 받는 것이 보통 더 빠르다", b: true },
      "세션마다 다시 받아야 하므로 '받는 셀'을 노트북 위쪽에 둔다",
      "DataLoader(num_workers=2) 처럼 읽기를 병렬로 하면 GPU 가 덜 기다린다 (CPU 코어 수가 적으니 크게 잡지 않는다)",
    ], { x: 0.6, y: 4.5, w: 12.1, h: 2.2, size: 17 });
  }

  {
    const s = d.slide("시간 재기: %%time 과 %timeit", { tag: "2교시 · 시간" });
    table(s, ["노트북", ".py 파일에서 같은 일", "언제"], [
      ["%%time (셀 첫 줄)", "t0 = time.perf_counter(); …; time.perf_counter() - t0", "학습처럼 오래 걸리는 셀을 한 번"],
      ["%timeit 식", "timeit.timeit(함수, number=…)", "짧은 연산을 여러 번 재서 평균"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [2.8, 6.0, 3.3], fontSize: 15, rowH: 0.7 });
    d.card(s, { x: 0.6, y: 3.9, w: 5.9, h: 2.8, fill: C.tealL, title: "%%time 의 출력 읽기", tColor: C.teal, size: 16, body: "Wall time: 실제로 흐른 시간 (벽시계)\nCPU times: CPU 가 일한 시간\nGPU 가 일하는 동안 CPU 는 기다리므로 둘이 다를 수 있다" });
    d.card(s, { x: 6.8, y: 3.9, w: 5.9, h: 2.8, fill: C.orangeL, title: "제대로 재는 요령", tColor: C.orange, size: 16, body: "첫 실행은 준비 운동이라 느리다 → 버린다\n여러 번 재서 중앙값\n다른 작업을 동시에 하지 않는다" });
  }

  {
    const s = d.slide("Step 2: NumPy 로 재 보기", { tag: "2교시 · 실습 step2_timing.py" });
    d.code(s, [
      "def measure(f, repeat=5):",
      "    f()                                  # 준비 운동",
      "    ts = []",
      "    for _ in range(repeat):",
      "        t0 = time.perf_counter()",
      "        f()",
      "        ts.append(time.perf_counter() - t0)",
      "    return float(np.median(ts))           # 중앙값",
    ], { x: 0.6, y: 1.45, w: 6.6, h: 2.65, size: 12, title: "step2_timing.py" });
    d.code(s, [
      "n=  256    0.38 ms",
      "n=  512    1.59 ms (4.2배)",
      "n= 1024    5.27 ms (3.3배)",
      "n= 2048   22.95 ms (4.4배)",
      "파이썬 for 합 vs NumPy sum → 132배",
    ], { x: 7.5, y: 1.45, w: 5.2, h: 2.65, size: 13, title: "실행 결과 (강의자 PC)" });
    img(s, "speed", 0.6, 4.25, 8.4);
    d.text(s, "n 이 2배면 계산량은 8배(n³)인데 시간은 약 4배: 작은 행렬은 CPU 코어를 다 쓰지 못한다. 그래서 '크기를 키워 보고' 재야 한다.", { x: 9.2, y: 4.35, w: 3.5, h: 2.5, size: 14 });
  }

  {
    const s = d.slide("GPU 시간 재기의 함정: 비동기 실행", { tag: "2교시 · 실습 step2_timing.py" });
    d.code(s, [
      "t0 = time.perf_counter(); y = x @ x; wrong = time.perf_counter() - t0",
      "",
      "t0 = time.perf_counter(); y = x @ x",
      "torch.cuda.synchronize()               # GPU 가 끝날 때까지 기다린다",
      "right = time.perf_counter() - t0",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.0, size: 14, title: "4096×4096 행렬 곱" });
    table(s, ["방법", "측정값 (RTX 4060 Ti)"], [
      ["동기화 없이", "0.076 ms  ← 주문만 넣고 돌아온 시간 (틀림)"],
      ["synchronize 후", "13.48 ms"],
      ["NumPy CPU, 같은 곱", "172 ms  → GPU 가 약 13배"],
    ], { x: 0.6, y: 3.7, w: 12.1, colW: [3.6, 8.5], fontSize: 15, rowH: 0.5 });
    d.text(s, "비유: 식당에서 주문서만 건네고 '요리 끝!'이라고 하면 안 된다. 음식이 나올 때까지 기다려야 요리 시간이다. Colab 의 T4 에서는 숫자가 다르다.", { x: 0.6, y: 6.05, w: 12.1, h: 0.8, size: 14, color: C.muted });
  }

  {
    const s = d.slide("교재의 GPU 학습 코드 (보완판)", { tag: "2교시 · 학습" });
    d.code(s, [
      "device = 'cuda' if torch.cuda.is_available() else 'cpu'",
      "model = nn.Sequential(nn.Flatten(), nn.Linear(784, 128),",
      "                      nn.ReLU(), nn.Linear(128, 10)).to(device)",
      "for epoch in range(3):",
      "    total, n = 0.0, 0",
      "    for x, y in tqdm(train_loader):          # 진행 막대",
      "        x, y = x.to(device), y.to(device)",
      "        loss = loss_fn(model(x), y)",
      "        optimizer.zero_grad(); loss.backward(); optimizer.step()",
      "        total += loss.item() * len(y); n += len(y)",
      "    print(f\"Epoch {epoch+1}, 평균 손실 {total / n:.3f}\")",
    ], { x: 0.6, y: 1.45, w: 8.4, h: 4.2, size: 13, title: "Lesson17_colab.ipynb" });
    d.explain(s, ["교재는 total_loss(938개 묶음 손실의 합)를 그대로 출력 → 469 같은 큰 수가 나온다", "평균으로 나눠야 Lesson 16 의 값(0.3~0.5)과 비교할 수 있다", "모델과 데이터를 같은 device 로"], { x: 9.3, y: 1.45, w: 3.5, h: 4.2 });
    d.text(s, "노트북 실행 결과(내 PC, CPU 로 확인): 3 에폭 평균 손실 0.543 → 0.401 → 0.361, 테스트 정확도 86.61%", { x: 0.6, y: 5.95, w: 12.1, h: 0.7, size: 16, bold: true, color: C.teal });
  }
};
