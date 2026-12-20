"""
Routes for Heritage Documentation.
"""

import logging

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from cloudinary_config import cloudinary
import crud
import schemas
from database import get_db
from utils.image_uploads import MAX_IMAGE_BYTES, validate_image_bytes


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/documentation",
    tags=["Documentation"],
)


@router.post("/upload")
async def upload_documentation_photo(file: UploadFile = File(...)):
    contents = await file.read(MAX_IMAGE_BYTES + 1)
    await file.close()

    try:
        validate_image_bytes(contents, file.content_type)
    except ValueError as exc:
        status_code = 413 if len(contents) > MAX_IMAGE_BYTES else 415
        raise HTTPException(status_code=status_code, detail=str(exc)) from exc

    try:
        result = cloudinary.uploader.upload(
            contents,
            folder="lokvirasat/documentation",
            resource_type="image",
        )
        return {"url": result["secure_url"]}
    except Exception as exc:
        logger.exception("Documentation image upload failed")
        raise HTTPException(
            status_code=502,
            detail="Image upload service is unavailable",
        ) from exc


@router.post(
    "/",
    response_model=schemas.HeritageDocumentationOut,
    status_code=201,
)
def create_documentation(
    payload: schemas.HeritageDocumentationCreate,
    db: Session = Depends(get_db),
):
    try:
        return crud.create_documentation(db, payload)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get(
    "/lead/{lead_id}",
    response_model=schemas.HeritageDocumentationOut,
)
def get_documentation(
    lead_id: str,
    db: Session = Depends(get_db),
):
    documentation = crud.get_documentation_by_lead(db, lead_id)
    if not documentation:
        raise HTTPException(status_code=404, detail="Documentation not found")
    return documentation
