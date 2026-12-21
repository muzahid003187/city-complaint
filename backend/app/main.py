import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, engine
from .routers import admin, auth, complaints

Base.metadata.create_all(bind=engine)

# On the live server, create the demo admin/user accounts automatically.
if os.getenv("SEED_DEMO", "false").lower() == "true":
    from .seed import seed

    seed()

app = FastAPI(
    title="City Complaint & Service Request API",
    description="FastAPI + PostgreSQL backend with JWT auth, role-based access, "
    "search, filter, sorting, pagination and full CRUD.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_origin_regex=r"https://.*\.(vercel\.app|netlify\.app)",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(complaints.router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {"message": "City Complaint API is running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
