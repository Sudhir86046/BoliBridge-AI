from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, dashboard, keys, projects, sts, stt, tts, wallet
from app.core.config import settings

app = FastAPI(title=settings.app_name, version=settings.app_version)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
        allow_headers=["*"],
    expose_headers=[
        "X-Model",
        "X-Duration-Seconds",
        "X-Cost-Units",
        "X-Request-Id",
        "Content-Disposition",
    ],
)

app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(dashboard.router)
app.include_router(keys.router)
app.include_router(wallet.router)
app.include_router(stt.router)
app.include_router(tts.router)
app.include_router(sts.router)


@app.get("/")
def home():
    return {"project": settings.app_name, "status": "running", "env": settings.app_env}


@app.get("/health")
def health():
    return {"api": "healthy"}
