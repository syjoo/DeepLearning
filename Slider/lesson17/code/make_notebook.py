"""Colab 실습 노트북 Lesson17_colab.ipynb 만들기 (pip install nbformat).  실행: python make_notebook.py
--smoke : 매직(!, %) 줄을 뺀 파이썬 코드만 이 컴퓨터에서 실행해 본다(Colab 전용 부분은 건너뜀).
"""
import sys
import nbformat as nbf

M, C = nbf.v4.new_markdown_cell, nbf.v4.new_code_cell
cells = [
    M("# Lesson 17. Colab 실습: GPU · Drive · 체크포인트 · TensorBoard\n"
      "튜링랩 프로그래밍학원 | TuringLab. Programming Academy\n\n"
      "**먼저**: 메뉴 `런타임 > 런타임 유형 변경 > 하드웨어 가속기: GPU(T4 등)` → 저장"),
    M("## 1. 하드웨어 확인"),
    C("import torch, sys\n"
      "IN_COLAB = 'google.colab' in sys.modules\n"
      "print('Colab:', IN_COLAB, '| torch', torch.__version__, '| GPU:', torch.cuda.is_available())\n"
      "if torch.cuda.is_available():\n"
      "    print(torch.cuda.get_device_name(0))"),
    C("!nvidia-smi"),
    M("## 2. 패키지 설치\n`!pip` 대신 `%pip` 를 쓰면 지금 실행 중인 커널(파이썬)에 설치된다. torch, tensorboard 는 Colab 에 이미 있다."),
    C("%pip install -q tqdm"),
    M("## 3. Google Drive 연결\n런타임이 끝나면 `/content` 의 파일은 사라진다. 남겨야 할 것은 Drive 에."),
    C("import os\n"
      "if IN_COLAB:\n"
      "    from google.colab import drive\n"
      "    drive.mount('/content/drive')\n"
      "    SAVE = '/content/drive/MyDrive/lesson17'\n"
      "else:\n"
      "    SAVE = './colab_out'\n"
      "os.makedirs(SAVE, exist_ok=True)\n"
      "CKPT = os.path.join(SAVE, 'ckpt.pth')\n"
      "print('저장 위치:', SAVE)"),
    M("## 4. 데이터: 로컬 디스크(`/content`)에 받기\nDrive 에서 작은 파일을 하나씩 읽으면 느리다. 데이터는 로컬로, 결과는 Drive 로."),
    C("import torchvision, torchvision.transforms as T\n"
      "from torch.utils.data import DataLoader\n"
      "train_data = torchvision.datasets.FashionMNIST('data', train=True, download=True, transform=T.ToTensor())\n"
      "test_data = torchvision.datasets.FashionMNIST('data', train=False, download=True, transform=T.ToTensor())\n"
      "g = torch.Generator().manual_seed(0)\n"
      "train_loader = DataLoader(train_data, batch_size=64, shuffle=True, generator=g, num_workers=2)\n"
      "test_loader = DataLoader(test_data, batch_size=1000)\n"
      "print(len(train_data), len(test_data))"),
    M("## 5. 모델과 체크포인트 불러오기\n이 셀을 다시 실행하면 Drive 에 있는 체크포인트에서 **이어서** 학습한다."),
    C("from torch import nn, optim\n"
      "device = 'cuda' if torch.cuda.is_available() else 'cpu'\n"
      "torch.manual_seed(0)\n"
      "model = nn.Sequential(nn.Flatten(), nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10)).to(device)\n"
      "optimizer = optim.Adam(model.parameters(), lr=1e-3)\n"
      "loss_fn = nn.CrossEntropyLoss()\n"
      "start, step = 0, 0\n"
      "if os.path.exists(CKPT):\n"
      "    ck = torch.load(CKPT, map_location=device)\n"
      "    model.load_state_dict(ck['model']); optimizer.load_state_dict(ck['optimizer'])\n"
      "    g.set_state(ck['loader_rng']); start, step = ck['epoch'], ck['step']\n"
      "print('시작 에폭:', start)"),
    M("## 6. 학습 (`%%time` 은 셀의 첫 줄에, 붙여서)"),
    C("%%time\n"
      "from tqdm.auto import tqdm\n"
      "from torch.utils.tensorboard import SummaryWriter\n"
      "writer = SummaryWriter(os.path.join(SAVE, 'runs'))   # 기록도 Drive 에\n"
      "EPOCHS = 3\n"
      "for epoch in range(start, EPOCHS):\n"
      "    model.train(); total, n = 0.0, 0\n"
      "    for x, y in tqdm(train_loader, desc=f'epoch {epoch + 1}'):\n"
      "        x, y = x.to(device), y.to(device)\n"
      "        loss = loss_fn(model(x), y)\n"
      "        optimizer.zero_grad(); loss.backward(); optimizer.step()\n"
      "        step += 1\n"
      "        writer.add_scalar('Loss/train', loss.item(), step)\n"
      "        total += loss.item() * len(y); n += len(y)\n"
      "    print(f'Epoch {epoch + 1}, 평균 손실 {total / n:.4f}')\n"
      "    tmp = CKPT + '.tmp'\n"
      "    torch.save({'model': model.state_dict(), 'optimizer': optimizer.state_dict(),\n"
      "                'loader_rng': g.get_state(), 'epoch': epoch + 1, 'step': step}, tmp)\n"
      "    os.replace(tmp, CKPT)          # 에폭마다 Drive 에 저장\n"
      "writer.close()"),
    C("model.eval(); correct = 0\n"
      "with torch.inference_mode():\n"
      "    for x, y in test_loader:\n"
      "        correct += (model(x.to(device)).argmax(1) == y.to(device)).sum().item()\n"
      "print(f'테스트 정확도 {correct / len(test_data) * 100:.2f}%')"),
    M("## 7. TensorBoard"),
    C("%load_ext tensorboard\n%tensorboard --logdir /content/drive/MyDrive/lesson17/runs"),
    M("## 8. 디스크·메모리·파일 정리"),
    C("!du -sh /content\n!free -h\n!ls -lh /content/drive/MyDrive/lesson17"),
    C("if IN_COLAB:\n"
      "    from google.colab import files\n"
      "    files.download(CKPT)          # 내 컴퓨터로 내려받기"),
]
nb = nbf.v4.new_notebook(cells=cells, metadata={"accelerator": "GPU", "colab": {"provenance": []},
                                                 "kernelspec": {"name": "python3", "display_name": "Python 3"}})
nbf.validate(nb)
nbf.write(nb, "../Lesson17_colab.ipynb")
print("Lesson17_colab.ipynb 저장, 셀", len(cells))

if "--smoke" in sys.argv:
    src = "\n".join(l for c in cells if c.cell_type == "code" for l in c.source.splitlines() if not l.lstrip().startswith(("!", "%")))
    exec(compile(src.replace("num_workers=2", "num_workers=0"), "notebook", "exec"), {"__name__": "nb"})
