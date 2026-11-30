// 3교시: 세션 제한 · 체크포인트 · TensorBoard · Gemini
const { C } = require("./lib");
const { img, F, table } = require("./helpers");

module.exports = function part3(d, pres) {
  d.section("3교시", "끊겨도 이어서, 기록하며 학습하기", "세션 제한 · 체크포인트에 담을 것 · 이어 하기 실험(NumPy/PyTorch) · TensorBoard · Gemini", "3교시 시작. Colab 에서 가장 아픈 경험: 몇 시간 학습하다 끊겨서 처음부터. 이번 시간에는 끊겨도 '같은 결과'로 이어 가는 법을 직접 증명한다.");

  {
    const s = d.slide("세션은 반드시 끝난다", { tag: "3교시 · 제한" });
    table(s, ["항목", "Google 이 밝힌 것 (Colab FAQ)", "교재"], [
      ["최대 실행 시간 (무료)", "최대 12시간, 사용 가능 상황과 사용 패턴에 따라 다름", "(언급 없음)"],
      ["아무것도 안 할 때", "유휴 상태면 시간이 초과된다. 시간은 공개하지 않음", "90분 뒤 끊김"],
      ["GPU 종류·사용 한도", "시간에 따라 바뀌며 공개하지 않음", "T4, V100"],
      ["Colab Pro+", "컴퓨팅 단위가 충분하면 최대 24시간 연속 실행", "더 긴 시간, 더 좋은 장비"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [2.8, 6.4, 2.9], fontSize: 14, rowH: 0.6 });
    d.bullets(s, [
      { t: "'90분'은 Google 이 공개한 숫자가 아니다 (많이 알려진 값일 뿐). 언제든 끊길 수 있다고 가정한다", b: true },
      "브라우저 탭을 닫거나 노트북이 잠자기에 들어가도 끊길 수 있다",
      "자동 클릭 같은 꼼수로 버티기보다 → 짧게 나누고, 자주 저장하고, 이어서 한다",
    ], { x: 0.6, y: 5.3, w: 12.1, h: 1.55, size: 15 });
  }

  {
    const s = d.slide("체크포인트에 담을 것", { tag: "3교시 · 체크포인트" });
    table(s, ["담을 것", "왜 필요한가", "빠뜨리면"], [
      ["모델 가중치", "학습한 결과 그 자체", "처음부터 다시"],
      ["옵티마이저 상태 (Adam 의 m, v, t)", "Adam 은 지난 기울기를 기억하며 보폭을 정한다", "이어서 해도 결과가 달라진다"],
      ["에폭 / step 번호", "어디서부터 이어 갈지", "같은 에폭을 또 하거나 건너뜀"],
      ["난수 상태 (섞는 순서)", "다음 에폭의 데이터 순서", "순서가 바뀌어 결과가 달라진다"],
      ["손실 기록", "그래프를 이어 그리기", "기록이 끊긴다"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [3.9, 4.8, 3.4], fontSize: 15, rowH: 0.62 });
    d.text(s, "교재의 torch.save(model.state_dict(), 'model.pth') 는 ① 가중치만 담고 ② /content 에 저장해 세션과 함께 사라진다.", { x: 0.6, y: 5.6, w: 12.1, h: 0.8, size: 17, bold: true, color: C.red });
  }

  {
    const s = d.slide("Step 3 (NumPy) ①: 저장과 불러오기", { tag: "3교시 · 실습 step3_checkpoint_numpy.py" });
    d.code(s, [
      "def save_ckpt(path, epoch, p, opt, rng, hist):",
      "    a = {f\"p_{k}\": v for k, v in p.items()}           # 가중치",
      "    a |= {f\"m_{k}\": v for k, v in opt.m.items()}      # Adam 기억 ①",
      "    a |= {f\"v_{k}\": v for k, v in opt.v.items()}      # Adam 기억 ②",
      "    a[\"t\"] = np.array(opt.t)                          # Adam 걸음 수",
      "    a[\"epoch\"] = np.array(epoch)",
      "    a[\"rng\"] = np.array(json.dumps(rng.bit_generator.state))  # 난수 상태",
      "    save_atomic(path, **a)",
      "",
      "def load_ckpt(path):",
      "    z = np.load(path)",
      "    p = {k[2:]: z[k] for k in z.files if k.startswith(\"p_\")}",
      "    rng.bit_generator.state = json.loads(str(z[\"rng\"]))",
    ], { x: 0.6, y: 1.45, w: 8.8, h: 5.1, size: 12, title: "step3_checkpoint_numpy.py (간추림)" });
    d.explain(s, ["np.savez: 여러 배열을 이름을 붙여 파일 하나에", "난수 상태는 사전(dict)이라 글자(json)로 바꿔 담는다", "저장 위치: Colab 이면 Drive, 아니면 현재 폴더"], { x: 9.7, y: 1.45, w: 3.1, h: 5.1 });
  }

  {
    const s = d.slide("원자적 저장: 저장하다 끊기면?", { tag: "3교시 · 체크포인트" });
    d.code(s, [
      "def save_atomic(path, **arrays):",
      "    tmp = path + \".tmp.npz\"",
      "    np.savez(tmp, **arrays)       # ① 임시 파일에 끝까지 쓴다",
      "    os.replace(tmp, path)         # ② 이름 바꾸기는 한 번에 일어난다",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 1.9, size: 15, title: "step3_checkpoint_numpy.py" });
    d.card(s, { x: 0.6, y: 3.6, w: 5.9, h: 3.1, fill: C.redL, title: "그냥 덮어쓰면", tColor: C.red, size: 16, body: "쓰는 도중 끊기면 반쯤 쓰인 파일만 남는다.\n옛 체크포인트도 이미 지워졌다 → 모두 잃는다." });
    d.card(s, { x: 6.8, y: 3.6, w: 5.9, h: 3.1, fill: C.greenL, title: "임시 파일 + 이름 바꾸기", tColor: C.green, size: 16, body: "① 도중에 끊기면 임시 파일만 망가지고 옛 체크포인트는 그대로.\n② 이름 바꾸기가 끝나면 새 체크포인트.\n실습 문제 4에서 확인한다." });
  }

  {
    const s = d.slide("Step 3 결과: 끊겼다 이어도 똑같다", { tag: "3교시 · 실습 결과" });
    table(s, ["실험", "1", "2", "(끊김)", "3", "4", "A 와 같은가?"], [
      ["(A) 끊김 없이 4 에폭", "0.5491", "0.4063", "-", "0.3642", "0.3346", "기준"],
      ["(B) 전부 저장 → 이어서", "0.5491", "0.4063", "재시작", "0.3642", "0.3346", { text: "비트 단위까지 같다", options: { bold: true, color: C.green } }],
      ["(C) 가중치만 저장 → 이어서", "0.5491", "0.4063", "재시작", "0.3643", "0.3331", { text: "가중치 차이 최대 0.411", options: { bold: true, color: C.red } }],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [3.3, 1.0, 1.0, 1.1, 1.0, 1.0, 3.7], fontSize: 15, rowH: 0.65 });
    d.bullets(s, [
      { t: "(B) 는 끊긴 적이 없는 것과 완전히 같다 → 이어 하기에 필요한 것을 모두 담았다는 증거", b: true },
      "(C) 는 Adam 이 기억(m, v, t)을 잃고 처음처럼 출발해 다른 길로 간다. 정확도는 85.24% vs 85.27% 로 비슷하지만 '같은 실험'은 아니다",
      "체크포인트 크기 1,197 KB = 가중치 + m + v (실습 문제 1)",
    ], { x: 0.6, y: 4.5, w: 12.1, h: 2.3, size: 16 });
    s.addNotes("에폭 열의 숫자는 그 에폭의 평균 훈련 손실. 실행: python step3_checkpoint_numpy.py");
  }

  {
    const s = d.slide("Step 4 (PyTorch): state_dict 로 담기", { tag: "3교시 · 실습 step4_checkpoint_torch.py" });
    d.code(s, [
      "g = torch.Generator().manual_seed(0)",
      "loader = DataLoader(ds, batch_size=64, shuffle=True, generator=g)",
      "",
      "torch.save({\"model\": model.state_dict(),",
      "            \"optimizer\": opt.state_dict(),     # Adam 의 기억",
      "            \"loader_rng\": g.get_state(),        # 섞는 순서",
      "            \"epoch\": ep + 1, \"hist\": hist}, tmp)",
      "os.replace(tmp, path)",
      "",
      "ck = torch.load(path, map_location=device)    # GPU→CPU 도 OK",
      "model.load_state_dict(ck[\"model\"])",
      "opt.load_state_dict(ck[\"optimizer\"])",
      "g.set_state(ck[\"loader_rng\"])",
    ], { x: 0.6, y: 1.45, w: 8.6, h: 5.0, size: 12, title: "step4_checkpoint_torch.py (간추림)" });
    d.code(s, ["(A) 0.7002 0.4711 0.4272", "(B) 0.7002 (끊김)", "    0.4711 0.4272", "같은가? True", "크기 1203 KB"], { x: 9.5, y: 1.45, w: 3.2, h: 2.6, size: 14, title: "실행 결과 (2만 장)" });
    d.text(s, "NumPy 판과 담는 내용이 1:1 로 대응한다. GPU 에서는 연산 순서 때문에 비트 단위로 같지 않을 수 있다 (이 실험은 CPU).", { x: 9.5, y: 4.3, w: 3.2, h: 2.2, size: 13, color: C.muted });
  }

  {
    const s = d.slide("TensorBoard: 학습을 그래프로 지켜보기", { tag: "3교시 · TensorBoard" });
    d.code(s, [
      "from torch.utils.tensorboard import SummaryWriter",
      "writer = SummaryWriter('/content/drive/MyDrive/lesson17/runs')",
      "step = 0                                   # 교재에는 정의가 빠져 있다",
      "for x, y in loader:",
      "    ...",
      "    step += 1",
      "    writer.add_scalar('Loss/train', loss.item(), step)",
      "writer.close()                             # 닫아야 끝까지 기록된다",
      "",
      "%load_ext tensorboard                       # Colab 셀에서 보기",
      "%tensorboard --logdir /content/drive/MyDrive/lesson17/runs",
    ], { x: 0.6, y: 1.45, w: 8.6, h: 4.5, size: 13, title: "Lesson17_colab.ipynb" });
    d.explain(s, ["add_scalar(이름, 값, 몇 번째)", "'Loss/train' 처럼 / 로 묶으면 화면에서 그룹으로 보인다", "기록 폴더를 Drive 에 두면 끊겨도 남는다"], { x: 9.5, y: 1.45, w: 3.3, h: 4.5 });
    d.text(s, "TensorBoard 는 Colab 에 미리 설치돼 있다. 내 PC 에서는 pip install tensorboard 후 tensorboard --logdir runs", { x: 0.6, y: 6.2, w: 12.1, h: 0.5, size: 14, color: C.muted });
  }

  {
    const s = d.slide("Step 5: 기록을 남기고 읽기 (CSV + TensorBoard)", { tag: "3교시 · 실습 step5_logging.py" });
    img(s, "log_curve", 0.6, 1.4, 12.1);
    d.bullets(s, [
      { t: "묶음 하나의 손실은 많이 흔들린다 → 이동 평균으로 흐름을 본다 (TensorBoard 의 Smoothing 과 같은 생각)", b: true },
      "테스트 정확도는 비싸므로 100 step 마다만 잰다. NumPy 학습 2 에폭, 1,876 step 기록",
      "CSV 는 라이브러리 없이 남길 수 있고, 엑셀·matplotlib 로 바로 연다",
    ], { x: 0.6, y: 5.5, w: 12.1, h: 1.3, size: 15 });
  }

  {
    const s = d.slide("Colab 노트북 한 장으로: Lesson17_colab.ipynb", { tag: "3교시 · 종합" });
    const st = [["1", "GPU 확인"], ["2", "%pip 설치"], ["3", "Drive 연결"], ["4", "데이터 → /content"], ["5", "체크포인트 불러오기"], ["6", "%%time 학습 + 저장"], ["7", "TensorBoard"], ["8", "정리·다운로드"]];
    st.forEach((t, i) => {
      const x = 0.6 + (i % 4) * 3.1, y = 1.6 + Math.floor(i / 4) * 1.3;
      d.box(s, `${t[0]}. ${t[1]}`, { x, y, w: 2.8, h: 0.95, fill: i === 4 || i === 5 ? C.orangeL : C.tealL, size: 16, bold: true });
    });
    d.bullets(s, [
      { t: "끊긴 뒤에는 위에서부터 다시 실행하면 된다: 5번 셀이 Drive 의 체크포인트를 찾아 이어서 학습", b: true },
      "확인: 매직 줄을 뺀 코드를 내 PC 에서 두 번 실행 → 두 번째는 '시작 에폭: 3'으로 이어 받음",
      "Colab 에서 직접 실행한 결과는 이 자료에 없다 (수업 시간에 함께 실행)",
    ], { x: 0.6, y: 4.4, w: 12.1, h: 2.3, size: 16 });
  }

  {
    const s = d.slide("자주 쓰는 점검 명령", { tag: "3교시 · 도구" });
    table(s, ["명령", "하는 일", "파이썬으로 (Step 1)"], [
      ["!nvidia-smi", "GPU 이름·메모리·사용률", "torch.cuda.get_device_properties(0)"],
      ["!free -h", "메모리 전체·사용 가능", "psutil.virtual_memory()"],
      ["!df -h /content", "디스크 남은 공간", "shutil.disk_usage('/content')"],
      ["!du -sh /content", "폴더가 차지한 크기", "os.walk + os.path.getsize"],
      ["!ls -lh", "파일 목록과 크기", "os.listdir, os.path.getsize"],
      ["%%time", "셀 실행 시간", "time.perf_counter()"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [2.8, 3.8, 5.5], fontSize: 15, rowH: 0.6 });
    d.text(s, "! 명령은 리눅스(Colab)용이라 Windows 에서는 대부분 동작하지 않는다.", { x: 0.6, y: 6.1, w: 12.1, h: 0.5, size: 15, color: C.muted });
  }

  {
    const s = d.slide("Colab 의 AI 도우미 (Gemini)", { tag: "3교시 · 최신 정보" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 2.6, fill: C.redL, title: "교재", tColor: C.red, size: 16, body: "Colab Pro+ 에서만 Gemini 기반 도우미가 나타난다." });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 2.6, fill: C.greenL, title: "현재 (Colab FAQ, 2026-11 확인)", tColor: C.green, size: 16, body: "AI 기능은 '자격이 되는 모든 사용자'에게 기본으로 켜져 있다 (Google 계정 만 18세 이상). 노트북 아래쪽의 Gemini 아이콘." });
    d.bullets(s, [
      { t: "코드 설명, 오류 고치기 제안, 코드 생성, 자연어 질문", b: true },
      "생성된 코드는 반드시 읽고 실행한다: 틀린 API, 오래된 방식(예: TorchScript)을 제안할 수 있다",
      "FAQ: 프롬프트와 생성 결과를 수집해 최대 18개월 보관 → 비밀 정보·개인정보를 넣지 않는다",
    ], { x: 0.6, y: 4.45, w: 12.1, h: 2.3, size: 16 });
  }

  {
    const s = d.slide("정리", { tag: "3교시 · 요약" });
    d.bullets(s, [
      { t: "노트북은 남고 런타임은 사라진다. 남길 것은 Drive 에", b: true },
      "GPU 는 처음에 켜고, torch.cuda.is_available() 로 확인",
      "%pip 로 설치, %%time 은 셀 첫 줄에 붙여서, GPU 시간은 synchronize 후",
      "데이터는 묶어서 /content 로, 결과는 Drive 로",
      "체크포인트 = 가중치 + 옵티마이저 + 에폭 + 난수 상태, 원자적으로 저장",
      "언제든 끊긴다고 가정하고, 이어서 돌렸을 때 같은 결과인지 확인한다",
    ], { x: 0.6, y: 1.6, w: 12.1, h: 5.0, size: 20, gap: 14 });
  }
};
