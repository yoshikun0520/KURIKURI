import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from openai import OpenAI

from personality import YOSHIKUN_PERSONALITY

ROOT = Path(__file__).parent
STATIC = ROOT / "static"

load_dotenv(ROOT / ".env")

api_key = os.getenv("OPENAI_API_KEY")
model = os.getenv("OPENAI_MODEL", "gpt-5")

if not api_key:
    raise RuntimeError("OPENAI_API_KEY がねぇぞ。.env を作って設定しろ、コラ。")

client = OpenAI(api_key=api_key)
app = FastAPI(title="よしくんGPT PWA")
app.mount("/static", StaticFiles(directory=STATIC), name="static")

history: list[dict] = []

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def index():
    return FileResponse(STATIC / "index.html")

@app.get("/offline")
def offline():
    return FileResponse(STATIC / "offline.html")

@app.get("/service-worker.js")
def service_worker():
    response = FileResponse(STATIC / "service-worker.js", media_type="application/javascript")
    response.headers["Service-Worker-Allowed"] = "/"
    response.headers["Cache-Control"] = "no-cache"
    return response

@app.post("/api/chat")
def chat(req: ChatRequest):
    global history
    text = req.message.strip()
    if not text:
        return {"reply": "何も書いてねぇじゃねぇか、コラ。"}

    messages = history + [{"role": "user", "content": text}]
    response = client.responses.create(
        model=model,
        instructions=YOSHIKUN_PERSONALITY,
        input=messages,
    )
    reply = response.output_text

    history.extend([
        {"role": "user", "content": text},
        {"role": "assistant", "content": reply},
    ])
    history = history[-40:]
    return {"reply": reply}

@app.post("/api/clear")
def clear():
    global history
    history = []
    return {"ok": True}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
