import logging

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session
from cloudinary.uploader import upload

import cloudinary_config
import crud
import schemas
from database import get_db
from utils.image_uploads import MAX_IMAGE_BYTES, validate_image_bytes


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/condition-reports",
    tags=["Condition Reports"],
)


@router.post("/upload")
async def upload_condition_report_image(file: UploadFile = File(...)):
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
            folder="lokvirasat/condition-reports",
            resource_type="image",
        )
        return {
            "url": result["secure_url"],
            "public_id": result.get("public_id"),
        }
    except Exception:
        logger.exception("Condition report image upload failed")
        raise HTTPException(
            status_code=502,
            detail="Image upload service is unavailable",
        )


@router.get(
    "/",
    response_model=list[schemas.ConditionReportOut],
)
def get_condition_reports(db: Session = Depends(get_db)):
    return crud.get_condition_reports(db)


@router.get(
    "/{report_id}",
    response_model=schemas.ConditionReportOut,
)
def get_condition_report(report_id: str, db: Session = Depends(get_db)):
    report = crud.get_condition_report(db, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Condition report not found")
    return report


@router.post(
    "/",
    response_model=schemas.ConditionReportOut,
)
def create_condition_report(
    payload: schemas.ConditionReportCreate,
    db: Session = Depends(get_db),
):
    try:
        return crud.create_condition_report(db, payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.patch(
    "/{report_id}",
    response_model=schemas.ConditionReportOut,
)
def update_condition_report(
    report_id: str,
    resolved: bool,
    db: Session = Depends(get_db),
):
    report = crud.resolve_condition_report(db, report_id, resolved)
    if not report:
        raise HTTPException(status_code=404, detail="Condition report not found")
    return report
