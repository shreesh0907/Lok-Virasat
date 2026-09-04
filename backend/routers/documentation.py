"""
Routes for Heritage Documentation.
"""

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
)

from cloudinary.uploader import upload

from sqlalchemy.orm import Session

import crud
import schemas

from database import get_db


router = APIRouter(
    prefix="/api/documentation",
    tags=["Documentation"],
)


ALLOWED_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
}

MAX_SIZE_MB = 10


# ---------------------------------------------------------------------------
# Upload Documentation Photo
# ---------------------------------------------------------------------------

@router.post("/upload")
async def upload_documentation_photo(
    file: UploadFile = File(...),
):

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=415,
            detail=(
                "Only JPEG, PNG, and WebP images "
                "are allowed"
            ),
        )

    contents = await file.read()

    if len(contents) > MAX_SIZE_MB * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail=(
                f"Image exceeds {MAX_SIZE_MB} MB limit"
            ),
        )

    try:
        result = upload(
            contents,
            folder="lokvirasat/documentation",
            resource_type="image",
        )

        return {
            "url": result["secure_url"]
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Image upload failed: {str(error)}",
        )


# ---------------------------------------------------------------------------
# Create Documentation
# ---------------------------------------------------------------------------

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
        return crud.create_documentation(
            db,
            payload,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        )


# ---------------------------------------------------------------------------
# Get Documentation
# ---------------------------------------------------------------------------

@router.get(
    "/lead/{lead_id}",
    response_model=schemas.HeritageDocumentationOut,
)
def get_documentation(
    lead_id: str,
    db: Session = Depends(get_db),
):

    documentation = crud.get_documentation_by_lead(
        db,
        lead_id,
    )

    if not documentation:
        raise HTTPException(
            status_code=404,
            detail="Documentation not found",
        )

    return documentation