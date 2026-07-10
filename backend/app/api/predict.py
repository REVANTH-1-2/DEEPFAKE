import os
import shutil
import uuid
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status, Query, Response
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.prediction import Prediction
from app.schemas.prediction import PredictionOut
from app.ai.pipeline import pipeline

router = APIRouter()

MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10MB
MAX_VIDEO_SIZE = 50 * 1024 * 1024  # 50MB

def validate_file_size(file: UploadFile, max_size: int):
    # Determine file size
    file.file.seek(0, os.SEEK_END)
    file_size = file.file.tell()
    file.file.seek(0)
    
    if file_size > max_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum size limit of {max_size // (1024 * 1024)}MB."
        )

@router.post("/image", response_model=PredictionOut)
async def predict_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    # Validate format
    extension = os.path.splitext(file.filename)[1].lower()
    if extension not in [".jpg", ".jpeg", ".png"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image format. Supported formats: JPG, JPEG, PNG."
        )
    
    validate_file_size(file, MAX_IMAGE_SIZE)

    # Save original uploaded file
    file_uuid = str(uuid.uuid4())
    filename = f"{file_uuid}{extension}"
    upload_path = os.path.join(settings.UPLOAD_DIR, filename)

    try:
        with open(upload_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Run AI prediction pipeline
        results = pipeline.analyze_image(upload_path, settings.PREDICTION_DIR)

        # Save to DB
        db_prediction = Prediction(
            user_id=current_user.id,
            filename=file.filename,
            file_type="image",
            prediction=results["prediction"],
            confidence=results["confidence"],
            processing_time=results["processing_time"],
            grad_cam_path=results["grad_cam_filename"]
        )
        db.add(db_prediction)
        db.commit()
        db.refresh(db_prediction)

        # Map to Output Schema
        return PredictionOut(
            id=db_prediction.id,
            user_id=db_prediction.user_id,
            filename=db_prediction.filename,
            file_type=db_prediction.file_type,
            prediction=db_prediction.prediction,
            confidence=db_prediction.confidence,
            processing_time=db_prediction.processing_time,
            grad_cam_filename=db_prediction.grad_cam_path,
            created_at=db_prediction.created_at
        )

    except Exception as e:
        # Cleanup uploaded file if failed
        if os.path.exists(upload_path):
            os.remove(upload_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI pipeline analysis failed: {str(e)}"
        )

@router.post("/video", response_model=PredictionOut)
async def predict_video(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    # Validate format
    extension = os.path.splitext(file.filename)[1].lower()
    if extension not in [".mp4", ".avi", ".mov"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid video format. Supported formats: MP4, AVI, MOV."
        )

    validate_file_size(file, MAX_VIDEO_SIZE)

    # Save original uploaded file
    file_uuid = str(uuid.uuid4())
    filename = f"{file_uuid}{extension}"
    upload_path = os.path.join(settings.UPLOAD_DIR, filename)

    try:
        with open(upload_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Run AI video prediction pipeline
        results = pipeline.analyze_video(upload_path, settings.PREDICTION_DIR)

        # Save to DB
        db_prediction = Prediction(
            user_id=current_user.id,
            filename=file.filename,
            file_type="video",
            prediction=results["prediction"],
            confidence=results["confidence"],
            processing_time=results["processing_time"],
            grad_cam_path=results["grad_cam_filename"]
        )
        db.add(db_prediction)
        db.commit()
        db.refresh(db_prediction)

        return PredictionOut(
            id=db_prediction.id,
            user_id=db_prediction.user_id,
            filename=db_prediction.filename,
            file_type=db_prediction.file_type,
            prediction=db_prediction.prediction,
            confidence=db_prediction.confidence,
            processing_time=db_prediction.processing_time,
            grad_cam_filename=db_prediction.grad_cam_path,
            created_at=db_prediction.created_at
        )

    except Exception as e:
        # Cleanup uploaded file if failed
        if os.path.exists(upload_path):
            os.remove(upload_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI video pipeline analysis failed: {str(e)}"
        )

@router.get("", response_model=List[PredictionOut])
def get_predictions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 10,
    search: Optional[str] = None,
    file_type: Optional[str] = None,
    prediction_type: Optional[str] = None,
) -> Any:
    # Scoped to current user (unless admin, who gets all user history or specific dashboards)
    query = db.query(Prediction)
    if current_user.role != "admin":
        query = query.filter(Prediction.user_id == current_user.id)
        
    if search:
        query = query.filter(Prediction.filename.ilike(f"%{search}%"))
    if file_type:
        query = query.filter(Prediction.file_type == file_type)
    if prediction_type:
        query = query.filter(Prediction.prediction == prediction_type)

    total_count = query.count()
    predictions = query.order_by(Prediction.created_at.desc()).offset(skip).limit(limit).all()
    
    # Return formatted predictions
    return [
        PredictionOut(
            id=p.id,
            user_id=p.user_id,
            filename=p.filename,
            file_type=p.file_type,
            prediction=p.prediction,
            confidence=p.confidence,
            processing_time=p.processing_time,
            grad_cam_filename=p.grad_cam_path,
            created_at=p.created_at
        )
        for p in predictions
    ]

@router.get("/{prediction_id}", response_model=PredictionOut)
def get_prediction_by_id(
    prediction_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    prediction = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not prediction:
        raise HTTPException(status_code=404, detail="Prediction not found")
        
    if current_user.role != "admin" and prediction.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this prediction record."
        )

    return PredictionOut(
        id=prediction.id,
        user_id=prediction.user_id,
        filename=prediction.filename,
        file_type=prediction.file_type,
        prediction=prediction.prediction,
        confidence=prediction.confidence,
        processing_time=prediction.processing_time,
        grad_cam_filename=prediction.grad_cam_path,
        created_at=prediction.created_at
    )

@router.delete("/{prediction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prediction(
    prediction_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Response:
    prediction = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not prediction:
        raise HTTPException(status_code=404, detail="Prediction not found")
        
    if current_user.role != "admin" and prediction.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this prediction record."
        )

    # Delete corresponding Grad-CAM visualization file if it exists
    if prediction.grad_cam_path:
        filepath = os.path.join(settings.PREDICTION_DIR, prediction.grad_cam_path)
        if os.path.exists(filepath):
            os.remove(filepath)

    db.delete(prediction)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
