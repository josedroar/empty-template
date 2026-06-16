from fastapi import FastAPI

app = FastAPI(title="Edinapp ClassRoom AI", version="1.0.0")


@app.get("/health")
def health():
    return {"status": "ok", "service": "classroom-ai"}
