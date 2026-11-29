"""Step 1. 지금 내가 어떤 컴퓨터 위에 있는가? — Colab 의 !nvidia-smi, !free -h, !du -sh 를 파이썬으로.
Colab 에서도, 내 PC 에서도 똑같이 돈다.  실행: python step1_env_check.py
"""
import os, platform, shutil, subprocess, sys


def in_colab():
    """Colab 에서만 google.colab 모듈을 불러올 수 있다."""
    try:
        import google.colab  # noqa: F401
        return True
    except ImportError:
        return False


def gb(n):
    return f"{n / 1024**3:.1f} GB"


def ram():
    """전체/사용 가능 메모리 (= !free -h).  psutil 은 Colab 에 기본 설치돼 있다."""
    try:
        import psutil
        m = psutil.virtual_memory()
        return m.total, m.available
    except ImportError:
        return None


def folder_size(path):
    """폴더 안 파일 크기의 합 (= !du -sh 폴더)."""
    total = 0
    for root, _, files in os.walk(path):
        for f in files:
            try:
                total += os.path.getsize(os.path.join(root, f))
            except OSError:
                pass                                        # 도중에 지워진 파일 등은 건너뜀
    return total


def gpu():
    """GPU 이름과 메모리 (= torch.cuda.is_available() + !nvidia-smi)."""
    try:
        import torch
    except ImportError:
        return "PyTorch 없음"
    if not torch.cuda.is_available():
        return "GPU 없음 (CPU 만 사용)"
    p = torch.cuda.get_device_properties(0)
    return f"{p.name}, {gb(p.total_memory)}"


if __name__ == "__main__":
    here = "/content" if in_colab() else os.getcwd()
    print("Colab 인가?      ", in_colab())
    print("Python           ", sys.version.split()[0], "|", platform.system())
    print("CPU 코어 수      ", os.cpu_count())
    r = ram()
    print("메모리           ", f"전체 {gb(r[0])}, 사용 가능 {gb(r[1])}" if r else "psutil 없음")
    d = shutil.disk_usage(here)
    print("디스크           ", f"전체 {gb(d.total)}, 남은 공간 {gb(d.free)}  ({here})")
    print("작업 폴더 크기   ", gb(folder_size(".")))
    print("GPU              ", gpu())
    if shutil.which("nvidia-smi"):                          # 드라이버가 있는 컴퓨터에서만
        out = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.used,memory.total,utilization.gpu",
                              "--format=csv,noheader"], capture_output=True, text=True).stdout.strip()
        print("nvidia-smi       ", out)
    assert d.free > 0 and os.cpu_count() >= 1
