// 표지 · 로드맵 · 1교시: Colab 환경과 하드웨어
const path = require("path");
const { C, FONT, IMG } = require("./lib");
const { F, table } = require("./helpers");

module.exports = function part1(d, pres) {
  {
    const s = pres.addSlide(); d.n += 1; s.background = { color: C.paper };
    s.addText("Lesson 17", { x: 0.9, y: 1.3, w: 11, h: 0.7, fontFace: FONT, fontSize: 28, bold: true, color: C.teal, margin: 0 });
    s.addText("Working Effectively with Google Colab", { x: 0.9, y: 2.0, w: 11.5, h: 1.0, fontFace: FONT, fontSize: 42, bold: true, color: C.ink, margin: 0 });
    s.addText("구름 위의 실험실을 잘 쓰는 법: 빌린 컴퓨터는 언젠가 돌려줘야 한다", { x: 0.9, y: 3.1, w: 11.5, h: 0.6, fontFace: FONT, fontSize: 22, color: C.teal, bold: true, margin: 0 });
    s.addText("런타임과 GPU · 매직 명령 · Drive와 데이터 · 시간 재기 · 체크포인트 · TensorBoard", { x: 0.9, y: 3.8, w: 11.5, h: 0.5, fontFace: FONT, fontSize: 18, color: C.muted, margin: 0 });
    ["GPU 켜기", "Drive 에 저장", "끊겨도 이어서"].forEach((t, i) => d.box(s, t, { x: 0.9 + i * 3.0, y: 4.8, w: 2.8, h: 0.7, fill: [C.orangeL, C.tealL, C.greenL][i], size: 18, bold: true }));
    s.addText("튜링랩 프로그래밍학원\nTuringLab. Programming Academy", { x: 0.9, y: 5.9, w: 6, h: 0.7, fontFace: FONT, fontSize: 14, color: C.ink, margin: 0 });
    s.addImage({ path: path.join(IMG, "logo.png"), x: 9.5, y: 6.0, w: 3.0, h: 3.0 * 118 / 756 });
    s.addNotes("오늘 3시간: 1교시 Colab 환경과 하드웨어, 2교시 파일·데이터·시간 재기, 3교시 끊김에 대비한 체크포인트와 학습 기록. 실습 코드는 내 PC 와 Colab 양쪽에서 돌아가게 만들었다. 슬라이드의 측정값은 강의자 PC(RTX 4060 Ti)에서 얻은 것이라 Colab 에서는 숫자가 다르다.");
  }

  {
    const s = d.slide("오늘의 로드맵: 3교시 (50분 수업 + 10분 휴식) × 3", { tag: "OVERVIEW" });
    table(s, ["교시", "주제", "직접 해보는 것"], [
      [{ text: "1교시", options: { bold: true } }, "Colab 이란 · 노트북과 런타임 · GPU/TPU · 매직 명령 · 패키지 설치", "Step 1 (환경 점검)"],
      [{ text: "2교시", options: { bold: true } }, "파일이 사는 세 곳 · Drive · 업로드/공유 · 데이터 읽기 속도 · 시간 재기", "Step 6 (파일 읽기), Step 2 (시간 재기)"],
      [{ text: "3교시", options: { bold: true } }, "세션 제한 · 체크포인트와 이어 하기 · TensorBoard · Gemini", "Step 3 · 4 · 5, Colab 노트북, 실습 문제"],
    ], { x: 0.6, y: 1.6, w: 12.1, colW: [1.3, 6.6, 4.2], fontSize: 16, rowH: 0.75 });
    d.bullets(s, [
      { t: "목표 ① Colab 에서 GPU 를 켜고 확인할 수 있다", b: true },
      "목표 ② 무엇이 사라지고 무엇이 남는지 알고, 저장 위치를 고를 수 있다",
      "목표 ③ 런타임이 끊겨도 같은 결과로 이어서 학습할 수 있다",
    ], { x: 0.6, y: 5.2, w: 12.1, h: 1.6, size: 17, gap: 5 });
  }

  {
    const s = d.slide("준비물: 파일과 실행", { tag: "OVERVIEW" });
    d.code(s, [
      "# 내 PC 에서",
      "pip install numpy matplotlib psutil torch torchvision tensorboard",
      "cd lesson17/code",
      "python data.py                 # Fashion-MNIST 내려받기 (한 번)",
      "python step1_env_check.py      # … step6 까지 차례로",
      "",
      "# Colab 에서",
      "#  1) colab.research.google.com → 업로드 → Lesson17_colab.ipynb",
      "#  2) 런타임 > 런타임 유형 변경 > GPU",
      "#  3) 위에서부터 셀을 하나씩 실행 (Shift+Enter)",
    ], { x: 0.6, y: 1.45, w: 8.3, h: 4.6, size: 13, title: "터미널 / 브라우저" });
    d.explain(s, ["step 코드는 Colab 셀에 붙여 넣어도 돈다 (Colab 이면 Drive 에 저장)", "Colab 노트북에는 Colab 전용 명령(!, %, drive.mount)이 들어 있다", "확인 환경: Python 3.11, PyTorch 2.15, RTX 4060 Ti (내 PC)", "Colab 에서의 숫자는 배정된 장비에 따라 다르다"], { x: 9.2, y: 1.45, w: 3.6, h: 4.6, title: "알아 둘 것" });
  }

  d.section("1교시", "Colab 환경과 하드웨어", "Colab 이란 · 노트북과 런타임 · GPU/TPU 켜기 · 환경 점검 · 매직 명령 · 패키지 설치", "1교시 시작. 지금까지는 내 PC 에서 돌렸다. GPU 가 없는 학생도 Colab 이면 무료 GPU 를 빌릴 수 있다. 다만 '빌린 것'이라 규칙이 있다.");

  {
    const s = d.slide("Google Colab 이란?", { tag: "1교시 · 소개" });
    F(d, s, "Colab = 브라우저로 쓰는 주피터 노트북 + 구글 데이터센터의 컴퓨터(가상 머신)", { x: 0.6, y: 1.5, w: 12.1, h: 0.85, size: 22, fill: C.tealL });
    d.card(s, { x: 0.6, y: 2.65, w: 2.9, h: 2.3, fill: C.greenL, title: "설치 없음", tColor: C.green, size: 15, body: "파이썬·PyTorch·NumPy 등이 이미 깔려 있다" });
    d.card(s, { x: 3.7, y: 2.65, w: 2.9, h: 2.3, fill: C.orangeL, title: "GPU/TPU", tColor: C.orange, size: 15, body: "무료로도 쓸 수 있다 (양과 종류는 정해져 있지 않다)" });
    d.card(s, { x: 6.8, y: 2.65, w: 2.9, h: 2.3, fill: C.purpleL, title: "공유", tColor: C.purple, size: 15, body: "구글 문서처럼 링크로 공유, GitHub 에서 바로 열기" });
    d.card(s, { x: 9.9, y: 2.65, w: 2.8, h: 2.3, fill: C.redL, title: "제한", tColor: C.red, size: 15, body: "세션 시간 제한, 끝나면 파일이 사라진다" });
    d.card(s, { x: 0.6, y: 5.2, w: 12.1, h: 1.5, fill: C.paper, title: "비유: PC방", size: 16, body: "좋은 컴퓨터를 빌려 쓸 수 있지만, 자리를 비우거나 시간이 끝나면 자리가 정리된다. 내 파일은 USB(=Drive)에 담아 가야 한다." });
  }

  {
    const s = d.slide("노트북 화면과 셀", { tag: "1교시 · 노트북" });
    d.card(s, { x: 0.6, y: 1.55, w: 5.9, h: 2.4, fill: C.tealL, title: "코드 셀 (+ 코드)", tColor: C.teal, size: 16, body: "파이썬 코드를 실행하고 결과를 아래에 보여 준다.\n셀 사이에 변수가 이어진다 (같은 런타임 안에서)." });
    d.card(s, { x: 6.8, y: 1.55, w: 5.9, h: 2.4, fill: C.orangeL, title: "텍스트 셀 (+ 텍스트)", tColor: C.orange, size: 16, body: "마크다운으로 설명, 수식, 그림을 적는다.\n노트북을 '실행되는 보고서'로 만든다." });
    table(s, ["단축키", "하는 일"], [
      ["Ctrl + Enter", "현재 셀 실행"],
      ["Shift + Enter", "실행하고 다음 셀로"],
      ["Ctrl + M  B", "아래에 코드 셀 추가"],
      ["Ctrl + M  H", "단축키 목록 보기"],
    ], { x: 0.6, y: 4.25, w: 7.0, colW: [2.6, 4.4], fontSize: 15, rowH: 0.5 });
    d.card(s, { x: 7.9, y: 4.25, w: 4.8, h: 2.5, fill: C.redL, title: "주의: 실행 순서", tColor: C.red, size: 15, body: "셀은 위에서 아래가 아니라 '누른 순서'대로 실행된다. 결과가 이상하면 런타임 > 모두 실행으로 처음부터 다시." });
  }

  {
    const s = d.slide("노트북 ≠ 런타임: 무엇이 남고 무엇이 사라지나", { tag: "1교시 · 런타임" });
    d.box(s, "내 브라우저", { x: 0.6, y: 1.8, w: 2.6, h: 1.0, fill: C.gray, size: 18, bold: true });
    d.arrow(s, 3.3, 2.3, 4.2, 2.3);
    d.box(s, "노트북 파일 (.ipynb)\nGoogle Drive 에 저장", { x: 4.3, y: 1.6, w: 3.6, h: 1.4, fill: C.greenL, size: 16, bold: true });
    d.arrow(s, 8.0, 2.3, 8.9, 2.3);
    d.box(s, "런타임 (가상 머신)\n/content · RAM · GPU", { x: 9.0, y: 1.6, w: 3.7, h: 1.4, fill: C.orangeL, size: 16, bold: true });
    d.card(s, { x: 0.6, y: 3.5, w: 5.9, h: 2.4, fill: C.greenL, title: "남는다", tColor: C.green, size: 16, body: "노트북의 코드와 텍스트, 저장된 출력\nDrive 에 쓴 파일 (모델, 기록)" });
    d.card(s, { x: 6.8, y: 3.5, w: 5.9, h: 2.4, fill: C.redL, title: "사라진다 (런타임이 끝나면)", tColor: C.red, size: 16, body: "변수와 메모리 속 모델\n/content 에 받은 데이터, 저장한 model.pth\n직접 설치한 패키지" });
    d.text(s, "그래서 Colab 의 첫 번째 규칙: 남겨야 할 것은 Drive 에, 다시 만들 수 있는 것은 /content 에.", { x: 0.6, y: 6.15, w: 12.1, h: 0.5, size: 17, bold: true, color: C.teal });
  }

  {
    const s = d.slide("GPU / TPU 켜기", { tag: "1교시 · 하드웨어" });
    ["런타임", "런타임 유형 변경", "GPU 또는 TPU 선택", "저장"].forEach((t, i) => {
      d.box(s, t, { x: 0.6 + i * 3.1, y: 1.7, w: 2.6, h: 0.8, fill: i === 2 ? C.orangeL : C.tealL, size: 17, bold: true });
      if (i < 3) d.arrow(s, 3.25 + i * 3.1, 2.1, 3.65 + i * 3.1, 2.1);
    });
    d.code(s, ["import torch", "print(torch.cuda.is_available())    # True 면 GPU 사용 가능", "!nvidia-smi                          # GPU 이름·메모리·사용률"], { x: 0.6, y: 2.9, w: 12.1, h: 1.4, size: 15, title: "확인" });
    d.bullets(s, [
      { t: "유형을 바꾸면 런타임이 새로 시작된다 → 변수와 /content 파일이 사라진다. 맨 처음에 바꾸자", b: true },
      "무료 사용자는 보통 T4 GPU 를 받는다는 보고가 많다. 교재의 V100 은 지금 목록에 없을 수 있다",
      "Google FAQ: 사용할 수 있는 GPU·TPU 종류는 '시간에 따라 바뀌며' 한도는 공개하지 않는다",
      "GPU 를 안 쓰는데 켜 두면 무료 사용량만 줄어든다 → 쓸 때만",
    ], { x: 0.6, y: 4.55, w: 12.1, h: 2.2, size: 16 });
  }

  {
    const s = d.slide("Step 1: 지금 어떤 컴퓨터 위에 있나?", { tag: "1교시 · 실습 step1_env_check.py" });
    d.code(s, [
      "def in_colab():",
      "    try:",
      "        import google.colab      # Colab 에만 있는 모듈",
      "        return True",
      "    except ImportError:",
      "        return False",
      "",
      "m = psutil.virtual_memory()        # = !free -h",
      "d = shutil.disk_usage(here)        # = !df -h",
      "total += os.path.getsize(f)        # = !du -sh 폴더",
      "p = torch.cuda.get_device_properties(0)   # GPU 이름·메모리",
    ], { x: 0.6, y: 1.45, w: 8.0, h: 4.1, size: 13, title: "step1_env_check.py (간추림)" });
    d.explain(s, ["Colab 인지 알아내면 저장 위치를 자동으로 고를 수 있다", "! 명령은 리눅스에서만 돈다. 파이썬으로 쓰면 Windows 에서도 돈다", "GPU 가 없으면 '없음'으로 표시하고 계속 진행"], { x: 8.9, y: 1.45, w: 3.9, h: 4.1 });
    d.code(s, ["Colab 인가? False | CPU 28코어 | 메모리 31.8 GB | GPU RTX 4060 Ti, 8.0 GB   (강의자 PC)"], { x: 0.6, y: 5.8, w: 12.1, h: 0.8, size: 14, title: "실행 결과" });
  }

  {
    const s = d.slide("매직 명령: !, %, %%", { tag: "1교시 · 매직 명령" });
    table(s, ["기호", "뜻", "예"], [
      ["!", "리눅스 터미널 명령을 실행", "!nvidia-smi   !ls -lh   !free -h   !du -sh /content"],
      ["%", "줄 매직: 그 줄에만 적용", "%pip install 패키지   %load_ext tensorboard   %timeit 식"],
      ["%%", "셀 매직: 셀 전체에 적용 (셀의 첫 줄에)", "%%time   %%writefile 파일이름.py"],
    ], { x: 0.6, y: 1.55, w: 12.1, colW: [1.2, 4.6, 6.3], fontSize: 16, rowH: 0.7 });
    d.card(s, { x: 0.6, y: 4.6, w: 5.9, h: 2.2, fill: C.redL, title: "교재의 '%% time'", tColor: C.red, size: 16, body: "%% 와 time 사이에 띄어쓰기가 있으면 셀 매직으로 인식되지 않는다.\n올바른 표기: %%time (셀 맨 첫 줄)" });
    d.card(s, { x: 6.8, y: 4.6, w: 5.9, h: 2.2, fill: C.greenL, title: "매직은 노트북 전용", tColor: C.green, size: 16, body: "! 와 % 는 IPython(노트북)만 알아듣는다.\n.py 파일에서는 subprocess, time 모듈로 같은 일을 한다 (Step 1, 2)" });
  }

  {
    const s = d.slide("패키지 설치: %pip 를 쓰자", { tag: "1교시 · 설치" });
    d.code(s, [
      "%pip install -q transformers        # 지금 커널(파이썬)에 설치",
      "!pip install -q transformers        # 교재 방식: 보통은 같지만 다른 파이썬에 깔릴 수 있다",
      "",
      "import transformers; print(transformers.__version__)   # 설치 확인",
    ], { x: 0.6, y: 1.45, w: 12.1, h: 2.0, size: 15 });
    d.bullets(s, [
      { t: "-q (--quiet): 긴 설치 기록을 숨긴다. -U (--upgrade): 새 버전으로 올린다", b: true },
      "이미 import 한 패키지를 올렸다면 '런타임 > 세션 다시 시작' 후에 새 버전이 적용된다",
      "설치한 패키지도 런타임이 끝나면 사라진다 → 설치 셀을 노트북 맨 위에 두자",
      "torch, numpy, tensorflow 등은 이미 있다. 버전을 바꾸면 다른 패키지와 충돌할 수 있으니 꼭 필요할 때만",
    ], { x: 0.6, y: 3.75, w: 12.1, h: 3.0, size: 17 });
  }

  {
    const s = d.slide("1교시 확인 질문", { tag: "1교시 · 정리" });
    d.bullets(s, [
      "① 노트북 파일과 런타임의 차이는? 각각 무엇이 남는가?",
      "② GPU 로 바꾼 뒤 앞에서 만든 변수가 없어졌다. 왜?",
      "③ !pip 와 %pip 의 차이는?",
      "④ %% time 이라고 쓴 셀이 시간을 재지 않는 이유는?",
    ], { x: 0.6, y: 1.7, w: 12.1, h: 3.8, size: 22, gap: 20 });
    d.text(s, "답은 해설집 1교시 끝에 있다.", { x: 0.6, y: 6.0, w: 12.1, h: 0.5, size: 15, color: C.muted });
  }
};
