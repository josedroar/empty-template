from fastapi import FastAPI

app = FastAPI(title="Edinapp Sync AI", version="1.0.0")


@app.get("/health")
def health():
    return {"status": "ok", "service": "sync-ai"}
