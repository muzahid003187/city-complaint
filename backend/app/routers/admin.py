import math
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import require_admin
from ..models import Complaint, User
from ..schemas import UserOut

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/stats")
def stats(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    total = db.query(func.count(Complaint.id)).scalar() or 0
    by_status = dict(
        db.query(Complaint.status, func.count(Complaint.id)).group_by(Complaint.status).all()
    )
    by_category = dict(
        db.query(Complaint.category, func.count(Complaint.id)).group_by(Complaint.category).all()
    )
    return {
        "total_complaints": total,
        "pending": by_status.get("Pending", 0),
        "in_progress": by_status.get("In Progress", 0),
        "resolved": by_status.get("Resolved", 0),
        "total_users": db.query(func.count(User.id)).scalar() or 0,
        "by_category": by_category,
    }


@router.get("/users")
def list_users(
    search: Optional[str] = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=50),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(User)
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(or_(User.name.ilike(term), User.email.ilike(term)))
    total = query.count()
    users = query.order_by(User.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return {
        "items": [UserOut.model_validate(u) for u in users],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, math.ceil(total / page_size)) if total else 1,
    }
