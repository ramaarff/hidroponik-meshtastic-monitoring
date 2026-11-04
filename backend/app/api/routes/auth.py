from datetime import datetime, timezone
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.api.deps import SessionDep, CurrentUser
from app.core.security import get_password_hash, verify_password, create_access_token
from app.db.models import User
from app.schemas.user import UserCreate, User as UserSchema, Token

router = APIRouter()

@router.post("/register", response_model=UserSchema, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate, session: SessionDep) -> Any:
    """
    Register a new user.
    """
    result = await session.execute(select(User).where(User.username == user_in.username))
    user = result.scalars().first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="This username is already taken. Please choose another.",
        )
    
    user = User(
        username=user_in.username,
        password_hash=get_password_hash(user_in.password),
    )
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return user

@router.post("/login", response_model=Token)
async def login(session: SessionDep, form_data: OAuth2PasswordRequestForm = Depends()) -> Any:
    """
    Authenticate and receive JWT token.
    """
    result = await session.execute(select(User).where(User.username == form_data.username))
    user = result.scalars().first()
    
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Invalid username or password")
    elif not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
        
    # Update last login
    user.last_login_at = datetime.now(timezone.utc)
    session.add(user)
    await session.commit()
    
    access_token = create_access_token(user.user_id)
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

@router.post("/logout")
async def logout(current_user: CurrentUser) -> Any:
    """
    Invalidate current session token (Client side handles token removal).
    """
    return {"message": "Successfully logged out"}

@router.get("/me", response_model=UserSchema)
async def read_user_me(current_user: CurrentUser) -> Any:
    """
    Get current authenticated user info.
    """
    return current_user
