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


# ---------------------------------------------------------------------------
# Upload Documentation Photo
# ---------------------------------------------------------------------------

@router.post("/upload")
async def upload_documentation_photo(
    file: UploadFile = File(...),
):

    contents = await file.read(MAX_IMAGE_BYTES + 1)
    await file.close()

    try:
        validate_image_bytes(contents, file.content_type)
    except ValueError as exc:
        status_code = 413 if len(contents) > MAX_IMAGE_BYTES else 415
        raise HTTPException(status_code=status_code, detail=str(exc)) from exc

    try:
        result = upload(
            contents,
            folder="lokvirasat/documentation",
            resource_type="image",
        )

        return {
            "url": result["secure_url"]
        }

    except Exception:
        logging.getLogger(__name__).exception("Documentation image upload failed")
        raise HTTPException(
            status_code=502,
            detail="Image upload service is unavailable",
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