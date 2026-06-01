from pydantic import BaseModel, EmailStr
from datetime import datetime


#per la post/register
class UserRegister(BaseModel):

    username: str

    email: EmailStr

    password: str

#post login
class UserLogin(BaseModel):

    email: EmailStr

    password: str


#response backend
class UserResponse(BaseModel):

    id: int

    username: str

    email: EmailStr

    created_at: datetime

    class Config:
        from_attributes = True