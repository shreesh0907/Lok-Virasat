"""
Pydantic v2 schemas for LokVirasat API.
"""

from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import (
    BaseModel,
    Field,
    model_validator,
)

from models import (
    HeritageCategory,
    VerificationStatus,
    LeadStatus,
    DocumentationStatus,
)


# ---------------------------------------------------------------------------
# Site Images
# ---------------------------------------------------------------------------

class ImageOut(BaseModel):
    id: int
    url: str
    caption: Optional[str] = None
    uploaded_at: Optional[datetime] = None

    model_config = {
        "from_attributes": True
    }


# ---------------------------------------------------------------------------
# Heritage Sites
# ---------------------------------------------------------------------------

class HeritageSiteCreate(BaseModel):
    id: str
    name: str
    description: str
    category: HeritageCategory

    longitude: float = Field(..., ge=-180, le=180)
    latitude: float = Field(..., ge=-90, le=90)

    zoom_level: float = 15.0
    pitch: float = 45.0
    bearing: float = 0.0

    verification_status: VerificationStatus = (
        VerificationStatus.community_reported
    )


class HeritageSiteOut(BaseModel):
    id: str
    name: str
    description: str
    category: HeritageCategory

    coordinates: list[float]

    zoom_level: float
    pitch: float
    bearing: float

    verification_status: VerificationStatus

    last_updated: Optional[datetime] = None

    # Cloudinary URLs
    images: list[str] = []

    model_config = {
        "from_attributes": True
    }

    @model_validator(mode="before")
    @classmethod
    def extract_site_data(cls, data):
        if hasattr(data, "__dict__"):
            from geoalchemy2.shape import to_shape

            if data.location is not None:
                point = to_shape(data.location)
                data.__dict__["coordinates"] = [
                    point.x,
                    point.y,
                ]

            data.__dict__["images"] = [
                image.url
                for image in (data.images or [])
            ]

        return data


# ---------------------------------------------------------------------------
# Heritage Leads
# ---------------------------------------------------------------------------

class HeritageLeadCreate(BaseModel):
    id: str
    name: str
    description: str
    category: HeritageCategory

    longitude: float = Field(..., ge=-180, le=180)
    latitude: float = Field(..., ge=-90, le=90)

    village_or_area: str
    submitted_by: str

    status: LeadStatus = LeadStatus.needs_documentation

    assigned_contributor: Optional[str] = None


class HeritageLeadOut(BaseModel):
    id: str
    name: str
    description: str
    category: HeritageCategory

    approximate_location: list[float]

    village_or_area: str
    submitted_by: str

    submitted_at: Optional[datetime] = None

    status: LeadStatus

    assigned_contributor: Optional[str] = None

    model_config = {
        "from_attributes": True
    }

    @model_validator(mode="before")
    @classmethod
    def extract_lead_geometry(cls, data):
        if hasattr(data, "__dict__"):
            from geoalchemy2.shape import to_shape

            if data.location is not None:
                point = to_shape(data.location)

                data.__dict__["approximate_location"] = [
                    point.x,
                    point.y,
                ]

        return data


# ---------------------------------------------------------------------------
# Condition Reports
# ---------------------------------------------------------------------------

class ConditionReportCreate(BaseModel):
    id: str
    site_id: str
    issue_type: str
    photo_url: str
    verified: bool = False
    resolved: bool = False
    description: str


class ConditionReportOut(BaseModel):
    id: str
    site_id: str
    issue_type: str
    photo_url: str

    verified: bool
    resolved: bool

    description: str

    created_at: Optional[datetime] = None

    model_config = {
        "from_attributes": True
    }


# ---------------------------------------------------------------------------
# Heritage Documentation
# ---------------------------------------------------------------------------

class HeritageDocumentationCreate(BaseModel):
    id: str
    lead_id: str
    contributor_id: str

    historical_information: str
    cultural_significance: str

    sources: Optional[str] = None

    latitude: float
    longitude: float

    # Cloudinary URLs
    photo_urls: list[str] = []

    status: DocumentationStatus = (
        DocumentationStatus.submitted
    )


class HeritageDocumentationOut(BaseModel):
    id: str
    lead_id: str
    contributor_id: str

    historical_information: str
    cultural_significance: str

    sources: Optional[str] = None

    latitude: float
    longitude: float

    photo_urls: list[str] = []

    status: DocumentationStatus

    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {
        "from_attributes": True
    }