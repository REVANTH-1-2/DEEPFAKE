from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.user import UserOut, UserUpdate
from app.core.security import get_password_hash

router = APIRouter()

@router.get("/profile", response_model=UserOut)
def read_user_profile(current_user: User = Depends(get_current_user)) -> Any:
    return current_user

@router.put("/profile", response_model=UserOut)
def update_user_profile(
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    # Update profile fields
    if user_in.name is not None:
        current_user.name = user_in.name
        
    if user_in.email is not None:
        # Check if email is already taken by another user
        existing_user = db.query(User).filter(User.email == user_in.email).first()
        if existing_user and existing_user.id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered by another account."
            )
        current_user.email = user_in.email
        
    if user_in.password is not None:
        current_user.password_hash = get_password_hash(user_in.password)

    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user
