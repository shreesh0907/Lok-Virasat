from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

import cloudinary_config
import crud
import schemas
from database import get_db
from cloudinary.uploader import upload


router = APIRouter(
    prefix="/api/condition-reports",
    tags=["Condition Reports"],
)


@router.post("/upload")
async def upload_condition_report_image(
    file: UploadFile = File(...),
    folder: str = Form("lokvirasat/condition-reports"),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Only image files are allowed",
        )

    try:
        contents = await file.read()

        result = upload(
            contents,
            folder=folder,
            resource_type="image",
        )

        return {
            "url": result["secure_url"],
            "public_id": result.get("public_id"),
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Image upload failed: {str(exc)}",
        )


@router.get(
    "/",
    response_model=list[schemas.ConditionReportOut],
)
def get_condition_reports(
    db: Session = Depends(get_db),
):
    return crud.get_condition_reports(db)


@router.get(
    "/{report_id}",
    response_model=schemas.ConditionReportOut,
)
def get_condition_report(
    report_id: str,
    db: Session = Depends(get_db),
):
    report = crud.get_condition_report(db, report_id)

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Condition report not found",
        )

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
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


@router.patch(
    "/{report_id}",
    response_model=schemas.ConditionReportOut,
)
def update_condition_report(
    report_id: str,
    resolved: bool,
    db: Session = Depends(get_db),
):
    report = crud.resolve_condition_report(
        db,
        report_id,
        resolved,
    )

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Condition report not found",
        )

    return report