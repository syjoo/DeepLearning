"""async def 와 def 의 차이를 보는 작은 서버. 두 주소 모두 '0.2초 걸리는 일'(time.sleep)을 한다. (이것은 추론의 대역이다)"""
import time
from fastapi import FastAPI

app = FastAPI()


@app.get("/blocking_async")
async def blocking_async():
    time.sleep(0.2)              # async def 안에서 기다리면 서버 전체(이벤트 루프)가 멈춘다
    return {"ok": True}


@app.get("/plain_def")
def plain_def():
    time.sleep(0.2)              # def 는 FastAPI 가 스레드 풀에서 돌리므로 다른 요청을 막지 않는다
    return {"ok": True}
