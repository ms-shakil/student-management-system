
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, ConfigDict


# Common student fields
class StudentBase(BaseModel):

    name: str = Field(
        min_length=2,
        max_length=100
    )

    email: EmailStr

    age: int = Field(
        gt=0,
        le=100
    )

    cgpa: float = Field(
        ge=0,
        le=4
    )

    district: str = Field(
        min_length=2,
        max_length=100
    )


# Schema for creating a student
class StudentCreate(StudentBase):
    pass


# Schema for updating a student
class StudentUpdate(BaseModel):

    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    email: EmailStr | None = None

    age: int | None = Field(
        default=None,
        gt=0,
        le=100
    )

    cgpa: float | None = Field(
        default=None,
        ge=0,
        le=4
    )

    district: str | None = Field(
        default=None,
        min_length=2,
        max_length=100
    )


# Schema for returning student information
class StudentResponse(StudentBase):

    id: int
    student_id: str
    image: str | None = None
    created_at: datetime | None = None

    model_config = ConfigDict(
        from_attributes=True
    )
