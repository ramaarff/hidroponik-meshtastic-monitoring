from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

# Shared properties
class UserBase(BaseModel):
    username: str

# Properties to receive via API on creation
class UserCreate(UserBase):
    password: str

class UserLogin(UserBase):
    password: str

# Properties to return to client
class User(UserBase):
    model_config = ConfigDict(from_attributes=True)
    
    user_id: str
    is_active: bool
    created_at: datetime
    last_login_at: Optional[datetime]

# Token schema
class Token(BaseModel):
    access_token: str
    token_type: str
