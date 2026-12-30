
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.routes.students import router as students_router
from app.database import engine
from pathlib import Path
from fastapi.staticfiles import StaticFiles
# Create FastAPI application
app = FastAPI(
    title="Student Management API",
    description="Student Management System Backend",
    version="1.0.0"
)
# Upload directory
UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Serve uploaded images
app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads"
)
# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(students_router)
# Home API
@app.get("/")
def home():
    return {
        "message": "Student Management API is running!"
    }


# PostgreSQL connection test
@app.get("/test-db")
def test_database():
    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT current_database()")
            )

            database_name = result.scalar()

        return {
            "status": "success",
            "message": "PostgreSQL connected successfully!",
            "database": database_name
        }

    except Exception as error:
        return {
            "status": "error",
            "message": str(error)
        }
