from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import CORS_ORIGINS, MODEL_CACHE_SIZE, MODEL_DIR
from app.routers.models import router as models_router
from app.routers.predict import router as predict_router
from app.services.registry import ModelRegistry


def create_app(model_dir: Path | None = None) -> FastAPI:
    @asynccontextmanager
    async def lifespan(application: FastAPI):
        application.state.registry = ModelRegistry(model_dir or MODEL_DIR, cache_size=MODEL_CACHE_SIZE)
        yield

    application = FastAPI(title="FoodInsight VN API", version="0.1.0", lifespan=lifespan)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )
    application.include_router(models_router)
    application.include_router(predict_router)
    return application


app = create_app()
