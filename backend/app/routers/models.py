import logging

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse

from app.schemas.model import Catalog, ModelDetail
from app.services.registry import ModelRegistry

router = APIRouter(prefix="/api/v1", tags=["models"])
logger = logging.getLogger(__name__)


def get_registry(request: Request) -> ModelRegistry:
    return request.app.state.registry


@router.get("/health")
def health(store: ModelRegistry = Depends(get_registry)):
    return {"status": "ok", "model_count": len(store.entries)}


@router.get("/models", response_model=Catalog)
def list_models(family: str | None = None, store: ModelRegistry = Depends(get_registry)):
    return Catalog(
        models=store.summaries(family),
        families=sorted({m.family for m in store.summaries()}),
        issues=store.issues,
    )


@router.get("/models/{model_id}", response_model=ModelDetail)
def model_detail(model_id: str, store: ModelRegistry = Depends(get_registry)):
    try:
        return store.detail(model_id)
    except KeyError:
        raise HTTPException(404, "Không tìm thấy model hoặc báo cáo.")
    except (ValueError, OSError, TypeError):
        logger.exception("Cannot read evaluation for %s", model_id)
        raise HTTPException(422, "Báo cáo checkpoint không hợp lệ.")


@router.get("/models/{model_id}/artifacts/{split}/{filename}")
def artifact(model_id: str, split: str, filename: str, store: ModelRegistry = Depends(get_registry)):
    try:
        return FileResponse(store.artifact(model_id, split, filename), media_type="image/png")
    except KeyError:
        raise HTTPException(404, "Không tìm thấy hình đánh giá.")
