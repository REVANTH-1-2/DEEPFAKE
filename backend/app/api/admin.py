import uuid
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.api.deps import get_current_active_admin
from app.models.user import User
from app.models.prediction import Prediction
from app.schemas.user import UserOut

router = APIRouter()

@router.get("/stats")
def get_admin_stats(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
) -> Any:
    total_users = db.query(User).count()
    total_predictions = db.query(Prediction).count()
    
    real_count = db.query(Prediction).filter(Prediction.prediction == "Real").count()
    fake_count = db.query(Prediction).filter(Prediction.prediction == "Fake").count()

    # Calculate average confidence
    avg_conf_row = db.query(func.avg(Prediction.confidence)).first()
    avg_confidence = float(avg_conf_row[0]) if avg_conf_row and avg_conf_row[0] is not None else 0.0

    # Calculate average processing time
    avg_proc_row = db.query(func.avg(Prediction.processing_time)).first()
    avg_processing_time = float(avg_proc_row[0]) if avg_proc_row and avg_proc_row[0] is not None else 0.0

    # Recent uploads (last 5)
    recent = db.query(Prediction).order_by(Prediction.created_at.desc()).limit(5).all()
    recent_uploads = [
        {
            "id": str(p.id),
            "filename": p.filename,
            "prediction": p.prediction,
            "confidence": p.confidence,
            "created_at": p.created_at,
            "user_email": db.query(User.email).filter(User.id == p.user_id).scalar() or "Unknown"
        }
        for p in recent
    ]

    return {
        "total_users": total_users,
        "total_predictions": total_predictions,
        "real_count": real_count,
        "fake_count": fake_count,
        "avg_confidence": avg_confidence,
        "avg_processing_time": avg_processing_time,
        "recent_uploads": recent_uploads
    }

@router.get("/users", response_model=List[UserOut])
def get_all_users(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
) -> Any:
    users = db.query(User).order_by(User.created_at.desc()).all()
    return users

@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user_by_admin(
    user_id: uuid.UUID,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
) -> Response:
    if user_id == admin_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot delete their own accounts."
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    db.delete(user)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
