from fastapi import FastAPI

app = FastAPI(title="Edinapp Schedule Engine", version="1.0.0")


@app.get("/health")
def health():
    return {"status": "ok", "service": "schedule-engine"}
