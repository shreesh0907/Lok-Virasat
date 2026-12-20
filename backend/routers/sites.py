"""
Routes for Heritage Sites.
"""

import logging

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
)

from sqlalchemy.orm import Session

from cloudinary.uploader import upload

import crud
import schemas

from database import get_db
from utils.image_uploads import MAX_IMAGE_BYTES, validate_image_bytes


router = APIRouter(
    prefix="/api/sites",
    tags=["Heritage Sites"],
)


# ---------------------------------------------------------------------------
# List / Get
# ---------------------------------------------------------------------------

@router.get(
    "/",
    response_model=list[schemas.HeritageSiteOut],
)
def list_sites(
    db: Session = Depends(get_db),
):
    return crud.get_sites(db)


@router.get(
    "/{site_id}",
    response_model=schemas.HeritageSiteOut,
)
def get_site(
    site_id: str,
    db: Session = Depends(get_db),
):

    site = crud.get_site(db, site_id)

    if not site:
        raise HTTPException(
            status_code=404,
            detail="Site not found",
        )

    return site


# ---------------------------------------------------------------------------
# Create / Delete
# ---------------------------------------------------------------------------

@router.post(
    "/",
    response_model=schemas.HeritageSiteOut,
    status_code=201,
)
def create_site(
    payload: schemas.HeritageSiteCreate,
    db: Session = Depends(get_db),
):

    existing = crud.get_site(db, payload.id)

    if existing:
        raise HTTPException(
            status_code=409,
            detail="A site with this id already exists",
        )

    return crud.create_site(db, payload)


@router.delete(
    "/{site_id}",
    status_code=204,
)
def delete_site(
    site_id: str,
    db: Session = Depends(get_db),
):

    deleted = crud.delete_site(db, site_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Site not found",
        )


# ---------------------------------------------------------------------------
# Site Image Upload → Cloudinary
# ---------------------------------------------------------------------------

@router.post(
    "/{site_id}/images",
    response_model=schemas.ImageOut,
    status_code=201,
)
async def upload_image(
    site_id: str,
    file: UploadFile = File(...),
    caption: str | None = Form(None),
    db: Session = Depends(get_db),
):

    site = crud.get_site(db, site_id)

    if not site:
        raise HTTPException(
            status_code=404,
            detail="Site not found",
        )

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
            folder="lokvirasat/sites",
            resource_type="image",
        )

        url = result["secure_url"]

        return crud.add_image_to_site(
            db,
            site_id=site_id,
            url=url,
            caption=caption,
        )

    except Exception:
        logging.getLogger(__name__).exception("Heritage site image upload failed")
        raise HTTPException(
            status_code=502,
            detail="Image upload service is unavailable",
        )