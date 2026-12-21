from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field

Category = Literal["Road", "Water", "Electricity", "Waste", "Other"]
Status = Literal["Pending", "In Progress", "Resolved"]
Priority = Literal["Low", "Medium", "High"]


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=6, max_length=128)


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


class ComplaintCreate(BaseModel):
    title: str = Field(min_length=5, max_length=160)
    description: str = Field(min_length=10, max_length=5000)
    category: Category
    location: str = Field(min_length=2, max_length=160)
    priority: Priority = "Medium"


class ComplaintUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=5, max_length=160)
    description: Optional[str] = Field(default=None, min_length=10, max_length=5000)
    category: Optional[Category] = None
    location: Optional[str] = Field(default=None, min_length=2, max_length=160)
    priority: Optional[Priority] = None
    status: Optional[Status] = None  # only admin may change this


class StatusUpdate(BaseModel):
    status: Status


class ComplaintOut(BaseModel):
    id: int
    title: str
    description: str
    category: str
    location: str
    status: str
    priority: str
    created_by: int
    owner_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class ComplaintList(BaseModel):
    items: list[ComplaintOut]
    total: int
    page: int
    page_size: int
    total_pages: int
