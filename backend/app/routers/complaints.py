import math
from datetime import date, datetime, time, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import case, or_
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..deps import get_current_user, require_admin
from ..models import Complaint, User
from ..schemas import ComplaintCreate, ComplaintList, ComplaintOut, ComplaintUpdate, StatusUpdate

router = APIRouter(prefix="/api/complaints", tags=["Complaints"])


def to_out(c: Complaint) -> ComplaintOut:
    return ComplaintOut(
        id=c.id,
        title=c.title,
        description=c.description,
        category=c.category,
        location=c.location,
        status=c.status,
        priority=c.priority,
        created_by=c.created_by,
        owner_name=c.owner.name if c.owner else None,
        created_at=c.created_at,
        updated_at=c.updated_at,
    )


@router.get("", response_model=ComplaintList)
def list_complaints(
    search: Optional[str] = None,
    category: Optional[str] = None,
    status_filter: Optional[str] = Query(default=None, alias="status"),
    priority: Optional[str] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    sort: str = "newest",
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=9, ge=1, le=50),
    db: Session = Depends(get_db),
):
    query = db.query(Complaint).options(joinedload(Complaint.owner))
    if search:
        term = f"%{search.strip()}%"
        conditions = [
            Complaint.title.ilike(term),
            Complaint.description.ilike(term),
            Complaint.location.ilike(term),
        ]
        if search.strip().isdigit():
            conditions.append(Complaint.id == int(search.strip()))
        query = query.filter(or_(*conditions))
    if category:
        query = query.filter(Complaint.category == category)
    if status_filter:
        query = query.filter(Complaint.status == status_filter)
    if priority:
        query = query.filter(Complaint.priority == priority)
    if date_from:
        query = query.filter(Complaint.created_at >= datetime.combine(date_from, time.min, tzinfo=timezone.utc))
    if date_to:
        query = query.filter(Complaint.created_at <= datetime.combine(date_to, time.max, tzinfo=timezone.utc))

    if sort == "oldest":
        query = query.order_by(Complaint.created_at.asc())
    elif sort == "title_asc":
        query = query.order_by(Complaint.title.asc())
    elif sort == "title_desc":
        query = query.order_by(Complaint.title.desc())
    elif sort == "priority":
        order = case((Complaint.priority == "High", 0), (Complaint.priority == "Medium", 1), else_=2)
        query = query.order_by(order, Complaint.created_at.desc())
    else:  # newest first
        query = query.order_by(Complaint.created_at.desc())

    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return ComplaintList(
        items=[to_out(c) for c in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=max(1, math.ceil(total / page_size)) if total else 1,
    )


@router.get("/my", response_model=list[ComplaintOut])
def my_complaints(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(Complaint)
        .options(joinedload(Complaint.owner))
        .filter(Complaint.created_by == current_user.id)
        .order_by(Complaint.created_at.desc())
        .all()
    )
    return [to_out(c) for c in rows]


@router.get("/{complaint_id}", response_model=ComplaintOut)
def get_complaint(complaint_id: int, db: Session = Depends(get_db)):
    complaint = (
        db.query(Complaint).options(joinedload(Complaint.owner)).filter(Complaint.id == complaint_id).first()
    )
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return to_out(complaint)


@router.post("", response_model=ComplaintOut, status_code=status.HTTP_201_CREATED)
def create_complaint(
    data: ComplaintCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    complaint = Complaint(**data.model_dump(), created_by=current_user.id, status="Pending")
    db.add(complaint)
    db.commit()
    db.refresh(complaint)
    complaint.owner = current_user
    return to_out(complaint)


def get_owned_or_admin(complaint_id: int, current_user: User, db: Session) -> Complaint:
    complaint = db.query(Complaint).options(joinedload(Complaint.owner)).filter(Complaint.id == complaint_id).first()
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if current_user.role != "admin" and complaint.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="You can only manage your own complaints")
    return complaint


@router.put("/{complaint_id}", response_model=ComplaintOut)
def update_complaint(
    complaint_id: int,
    data: ComplaintUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    complaint = get_owned_or_admin(complaint_id, current_user, db)
    updates = data.model_dump(exclude_unset=True)
    if "status" in updates and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admin can change complaint status")
    for field, value in updates.items():
        setattr(complaint, field, value)
    db.commit()
    db.refresh(complaint)
    return to_out(complaint)


@router.patch("/{complaint_id}/status", response_model=ComplaintOut)
def update_status(
    complaint_id: int,
    data: StatusUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    complaint = db.query(Complaint).options(joinedload(Complaint.owner)).filter(Complaint.id == complaint_id).first()
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint not found")
    complaint.status = data.status
    db.commit()
    db.refresh(complaint)
    return to_out(complaint)


@router.delete("/{complaint_id}")
def delete_complaint(
    complaint_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    complaint = get_owned_or_admin(complaint_id, current_user, db)
    db.delete(complaint)
    db.commit()
    return {"message": "Complaint deleted successfully"}
