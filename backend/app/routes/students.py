
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    status,
)

from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Student
from app.schemas import (
    StudentCreate,
    StudentUpdate,
    StudentResponse,
)


# ==========================================
# ROUTER CONFIGURATION
# ==========================================

router = APIRouter(
    prefix="/api/students",
    tags=["Students"]
)


# ==========================================
# IMAGE UPLOAD CONFIGURATION
# ==========================================

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 2 * 1024 * 1024  # 2 MB

ALLOWED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
}

ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
}


# ==========================================
# CREATE STUDENT
# ==========================================

@router.post(
    "/",
    response_model=StudentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_student(
    student: StudentCreate,
    db: Session = Depends(get_db)
):
    try:
        # Create temporary ID (maximum 20 characters)
        new_student = Student(
            student_id=uuid4().hex[:20],
            name=student.name,
            email=str(student.email),
            age=student.age,
            cgpa=student.cgpa,
            district=student.district,
            image=None
        )

        # Add student to database session
        db.add(new_student)

        # Generate internal database ID
        db.flush()

        # Generate final Student ID
        new_student.student_id = f"STU-{new_student.id:04d}"

        # Save permanently
        db.commit()

        db.refresh(new_student)

        return new_student

    except Exception:
        db.rollback()
        raise


# ==========================================
# GET ALL STUDENTS
# ==========================================

@router.get(
    "/",
    response_model=list[StudentResponse]
)
def get_students(
    db: Session = Depends(get_db)
):
    students = (
        db.query(Student)
        .order_by(Student.id.asc())
        .all()
    )

    return students


# ==========================================
# GET SINGLE STUDENT
# ==========================================

@router.get(
    "/{student_id}",
    response_model=StudentResponse
)
def get_student(
    student_id: int,
    db: Session = Depends(get_db)
):
    student = (
        db.query(Student)
        .filter(Student.id == student_id)
        .first()
    )

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )

    return student


# ==========================================
# UPDATE STUDENT
# ==========================================

@router.patch(
    "/{student_id}",
    response_model=StudentResponse
)
def update_student(
    student_id: int,
    student_data: StudentUpdate,
    db: Session = Depends(get_db)
):
    student = (
        db.query(Student)
        .filter(Student.id == student_id)
        .first()
    )

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )

    # Get only fields sent by frontend
    update_data = student_data.model_dump(
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update data provided"
        )

    try:
        for field, value in update_data.items():

            if value is None:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"{field} cannot be null"
                )

            if field == "email":
                value = str(value)

            setattr(student, field, value)

        db.commit()
        db.refresh(student)

        return student

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise


# ==========================================
# DELETE STUDENT
# ==========================================

@router.delete(
    "/{student_id}"
)
def delete_student(
    student_id: int,
    db: Session = Depends(get_db)
):
    student = (
        db.query(Student)
        .filter(Student.id == student_id)
        .first()
    )

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )

    old_image = student.image

    try:
        db.delete(student)
        db.commit()

    except Exception:
        db.rollback()
        raise

    # Remove uploaded image from folder
    if old_image and old_image.startswith("/uploads/"):
        old_path = UPLOAD_DIR / Path(old_image).name

        if old_path.exists() and old_path.is_file():
            old_path.unlink()

    return {
        "message": "Student deleted successfully!"
    }


# ==========================================
# UPLOAD STUDENT IMAGE
# ==========================================

@router.post(
    "/{student_id}/image",
    response_model=StudentResponse
)
async def upload_student_image(
    student_id: int,
    image: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # Find student
    student = (
        db.query(Student)
        .filter(Student.id == student_id)
        .first()
    )

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )

    # Check file extension
    extension = Path(image.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPG, JPEG, PNG and WEBP images are allowed"
        )

    # Check content type
    if image.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image type"
        )

    # Read image
    content = await image.read(MAX_FILE_SIZE + 1)

    # Check file size
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image size must not exceed 2 MB"
        )

    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image file is empty"
        )

    # Generate unique filename
    filename = f"{uuid4().hex}{extension}"

    file_path = UPLOAD_DIR / filename

    # Save image file
    file_path.write_bytes(content)

    # Store old image path
    old_image = student.image

    # Save new image path
    student.image = f"/uploads/{filename}"

    try:
        db.commit()
        db.refresh(student)

    except Exception:
        db.rollback()

        if file_path.exists():
            file_path.unlink()

        raise

    # Delete previous uploaded image
    if old_image and old_image.startswith("/uploads/"):
        old_path = UPLOAD_DIR / Path(old_image).name

        if old_path.exists() and old_path.is_file():
            old_path.unlink()

    return student
