from datetime import datetime
from pydantic import BaseModel
from uuid import UUID
from typing import Optional

class PredictionBase(BaseModel):
    filename: str
    file_type: str
    prediction: str
    confidence: float
    processing_time: float

class PredictionCreate(PredictionBase):
    user_id: UUID
    grad_cam_path: Optional[str] = None

class PredictionOut(PredictionBase):
    id: UUID
    user_id: UUID
    grad_cam_filename: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class PredictionStats(BaseModel):
    total_predictions: int
    real_count: int
    fake_count: int
    avg_confidence: float
    avg_processing_time: float
