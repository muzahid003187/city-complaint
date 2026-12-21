"""Create demo admin/user accounts and sample complaints.

Run:  python -m app.seed
Demo logins (for submission):
  Admin: admin@example.com / Admin@123
  User:  user@example.com  / User@123
"""

from .database import Base, SessionLocal, engine
from .models import Complaint, User
from .security import hash_password

SAMPLES = [
    ("Broken road near the main market", "The road has deep holes and rickshaws get stuck every day.", "Road", "Main Market Road", "High", "Pending"),
    ("No water supply for two days", "Our whole lane has had no water since yesterday morning.", "Water", "Lane 5, Mirpur", "High", "In Progress"),
    ("Street light not working", "The street light near the school gate stays off at night.", "Electricity", "School Gate, Uttara", "Medium", "Pending"),
    ("Garbage pile beside the canal", "Garbage has not been collected for a week and the smell is bad.", "Waste", "Canal Side, Mohammadpur", "Medium", "Pending"),
    ("Waterlogging after rain", "Rain water stays on the road for hours and blocks walking.", "Road", "Station Road", "High", "Resolved"),
    ("Low water pressure in the morning", "Water pressure is too low to fill tanks in the morning.", "Water", "Block C, Banani", "Low", "Pending"),
    ("Frequent power cuts in the evening", "Power goes out three or four times every evening.", "Electricity", "Sector 11, Uttara", "Medium", "In Progress"),
    ("Overflowing dustbin near bus stop", "The dustbin is full and waste is spreading on the footpath.", "Waste", "Bus Stop, Farmgate", "Low", "Resolved"),
    ("Footpath occupied by stalls", "Pedestrians cannot walk because stalls cover the footpath.", "Other", "New Market Area", "Medium", "Pending"),
    ("Cracked footbridge steps", "Two steps of the footbridge are cracked and risky for children.", "Road", "Footbridge, Dhanmondi 27", "High", "Pending"),
    ("Dirty water from tap", "Tap water looks muddy and smells strange since Monday.", "Water", "Old Town Lane 2", "High", "Pending"),
    ("Transformer sparking at night", "Sparks come from the transformer during rain at night.", "Electricity", "College Road", "High", "In Progress"),
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == "admin@example.com").first()
        if admin is None:
            admin = User(name="Admin", email="admin@example.com", hashed_password=hash_password("Admin@123"), role="admin")
            db.add(admin)
        user = db.query(User).filter(User.email == "user@example.com").first()
        if user is None:
            user = User(name="Demo User", email="user@example.com", hashed_password=hash_password("User@123"), role="user")
            db.add(user)
        db.commit()
        db.refresh(admin)
        db.refresh(user)
        if db.query(Complaint).count() == 0:
            for title, description, category, location, priority, status in SAMPLES:
                db.add(
                    Complaint(
                        title=title,
                        description=description,
                        category=category,
                        location=location,
                        priority=priority,
                        status=status,
                        created_by=user.id,
                    )
                )
            db.commit()
        print("Seed done. Admin: admin@example.com / Admin@123 | User: user@example.com / User@123")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
