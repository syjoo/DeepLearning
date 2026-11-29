"""Step 1. 실행 방식: 즉시 실행(eager, 동적) vs 그래프(정적) — NumPy 로 직접 만들어 보기.
실행: python step1_graph_numpy.py
"""
import numpy as np


# ---------------- (A) 즉시 실행: 한 줄을 쓰면 바로 계산된다 ----------------
def eager(x):
    h = x * 2
    print("   중간값 h =", h)                  # 아무 데서나 값을 볼 수 있다
    if h.sum() > 0:                            # 값에 따라 갈라지는 보통의 파이썬 if
        return h + 1
    return h - 1


# ---------------- (B) 그래프: 먼저 '설계도'를 만들고, 나중에 값을 넣어 돌린다 ----------------
class Node:
    """계산 한 칸. op = 할 일, parents = 재료가 되는 칸들. 만드는 순간에는 계산하지 않는다."""
    def __init__(self, op, *parents, name=""):
        self.op, self.parents, self.name = op, parents, name

    def __mul__(self, o): return Node(np.multiply, self, as_node(o), name="mul")
    def __add__(self, o): return Node(np.add, self, as_node(o), name="add")


def as_node(v):
    return v if isinstance(v, Node) else Node(lambda: v, name=f"const {v}")


def placeholder(name):
    return Node(None, name=name)               # 값이 나중에 들어오는 빈칸


def run(node, feed, log=None):
    """'세션 실행': 재료부터 차례로 계산한다. feed = 빈칸에 넣을 값."""
    if node.op is None:
        return feed[node.name]
    args = [run(p, feed, log) for p in node.parents]
    if log is not None:
        log.append(node.name)
    return node.op(*args)


def cond(pred, yes, no):
    """그래프에는 파이썬 if 를 쓸 수 없다 → '갈림길'도 칸(node)으로 만들어야 한다."""
    return Node(np.where, pred, yes, no, name="cond")


def positive_sum(h):
    return Node(lambda a: a.sum() > 0, h, name="sum>0")


if __name__ == "__main__":
    x = np.array([1.0, -3.0, 4.0])

    print("[즉시 실행]")
    out_eager = eager(x)
    print("   결과 =", out_eager)

    print("[그래프] 1) 설계도 만들기 (아직 계산 안 함)")
    X = placeholder("x")
    H = X * 2
    print("   H 를 출력해도 숫자가 아니라 칸 이름:", H.name, "← 디버깅이 어려운 이유")
    OUT = cond(positive_sum(H), H + 1, H + (-1))

    print("[그래프] 2) 값을 넣어 실행")
    log = []
    out_graph = run(OUT, {"x": x}, log)
    print("   결과 =", out_graph)
    print("   실행한 칸:", log)
    assert np.allclose(out_eager, out_graph)
    assert np.allclose(run(OUT, {"x": -x}), eager(-x))      # 같은 설계도를 다른 값으로 재사용

    # 그래프의 장점: 실행 전에 설계도 전체가 보이므로 최적화할 수 있다 (예: x*2*3 → x*6)
    G = (X * 2) * 3
    def fold(n):
        """상수 곱 두 번을 한 번으로 합치는 아주 작은 '컴파일러'."""
        if n.name == "mul" and n.parents[0].name == "mul":
            a, b = n.parents[0].parents[1], n.parents[1]
            if a.name.startswith("const") and b.name.startswith("const"):
                return n.parents[0].parents[0] * float(a.op() * b.op())
        return n
    before, after = [], []
    r1 = run(G, {"x": x}, before)
    r2 = run(fold(G), {"x": x}, after)
    count = lambda lg: sum(s == "mul" for s in lg)
    print(f"[최적화] 곱셈 {count(before)}번 → {count(after)}번, 결과 동일 {np.allclose(r1, r2)}")
    assert np.allclose(r1, r2) and count(before) == 2 and count(after) == 1
