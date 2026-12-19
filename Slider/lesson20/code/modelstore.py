"""Lesson 20 공통: 모델을 '버전 폴더 + 설명서(manifest) + 해시'로 저장하고, 불러올 때 검증하는 작은 저장소 (NumPy 만 필요).
구조:  store/<이름>/v1.0.0/weights.npz   ← 가중치 (pickle 을 쓰지 않는 npz)
                          /manifest.json ← 만든 날짜, 하이퍼파라미터, 시험 성능, 환경, 파일 해시
"""
import hashlib, json, os, platform, subprocess, sys, datetime
import numpy as np


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _git_commit():
    try:
        return subprocess.run(["git", "rev-parse", "--short", "HEAD"], capture_output=True, text=True, timeout=5).stdout.strip() or None
    except Exception:
        return None


def _ver(v):
    return tuple(int(i) for i in v.lstrip("v").split("."))                  # "v1.10.0" > "v1.9.0" (문자열 비교는 틀린다)


def save_version(root, name, version, params, hyper, metrics, arch, extra=None):
    d = os.path.join(root, name, f"v{version}")
    if os.path.exists(d):
        raise FileExistsError(f"{d} 는 이미 있다. 같은 버전을 덮어쓰지 않는다 (새 버전 번호를 쓸 것)")
    os.makedirs(d)
    tmp = os.path.join(d, "weights.npz.tmp")
    with open(tmp, "wb") as f:
        np.savez(f, **params)
    os.replace(tmp, os.path.join(d, "weights.npz"))                          # 쓰다 끊겨도 반쪽 파일이 남지 않게
    manifest = {"name": name, "version": version, "created": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
                "git_commit": _git_commit(), "python": platform.python_version(), "numpy": np.__version__, "platform": sys.platform,
                "arch": arch, "hyper": hyper, "metrics": metrics, "files": {"weights.npz": sha256_file(os.path.join(d, "weights.npz"))}, **(extra or {})}
    with open(os.path.join(d, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    return d


def versions(root, name):
    p = os.path.join(root, name)
    return sorted((v[1:] for v in os.listdir(p) if v.startswith("v")), key=_ver) if os.path.isdir(p) else []


def load_version(root, name, version=None):
    """version=None 이면 가장 높은 번호. 해시가 다르면 불러오지 않고 오류."""
    vs = versions(root, name)
    version = version or vs[-1]
    d = os.path.join(root, name, f"v{version}")
    m = json.load(open(os.path.join(d, "manifest.json"), encoding="utf-8"))
    for fn, want in m["files"].items():
        got = sha256_file(os.path.join(d, fn))
        if got != want:
            raise ValueError(f"{fn} 의 해시가 다르다: 기록 {want[:12]}… / 실제 {got[:12]}… (파일이 바뀌었거나 깨졌다)")
    with np.load(os.path.join(d, "weights.npz"), allow_pickle=False) as z:   # pickle 금지: 파일을 열어도 코드가 실행되지 않는다
        params = {k: z[k] for k in z.files}
    return params, m
