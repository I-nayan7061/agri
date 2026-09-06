from fastapi import Header, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
import models

def get_current_user_optional(
    authorization: Optional[str] = Header(None),
    x_user_id: Optional[str] = Header(None),
    db: Session = Depends(get_db)
) -> Optional[models.User]:
    """
    Retrieves authenticated user from Bearer Token or X-User-Id header.
    Returns None if visiting as unauthenticated guest.
    """
    user_id = None
    if x_user_id:
        try:
            user_id = int(x_user_id)
        except ValueError:
            user_id = None
    elif authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        # Token format: 'jwt-token-demo-{user_id}-{role}' or numeric id
        parts = token.split("-")
        for part in parts:
            if part.isdigit():
                user_id = int(part)
                break
    
    if user_id:
        user = db.query(models.User).filter(models.User.id == user_id).first()
        if user:
            return user
            
    return None


def get_current_user_required(
    current_user: Optional[models.User] = Depends(get_current_user_optional)
) -> models.User:
    """
    Strict Access Control: Raises HTTP 401 if user is not authenticated.
    Unauthenticated guests cannot perform mutations or state changes.
    """
    if not current_user:
        raise HTTPException(
            status_code=401,
            detail="Authentication required: Please sign in or register to add listings, place orders, or make changes."
        )
    return current_user
