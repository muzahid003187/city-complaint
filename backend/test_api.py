"""Quick end-to-end API check against a temporary SQLite database.

Run:  DEBUG_RETURN_RESET_TOKEN=true DATABASE_URL=sqlite:///./test.db python test_api.py
"""

import os

os.environ.setdefault("DEBUG_RETURN_RESET_TOKEN", "true")
os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402
from app.seed import seed  # noqa: E402

seed()
client = TestClient(app)

# Health + listing with pagination
assert client.get("/health").json() == {"status": "ok"}
page1 = client.get("/api/complaints", params={"page": 1, "page_size": 5}).json()
assert page1["total"] >= 12 and len(page1["items"]) == 5 and page1["total_pages"] >= 3, page1

# Search + filter + sort
found = client.get("/api/complaints", params={"search": "water", "category": "Water", "sort": "title_asc"}).json()
assert found["total"] >= 2 and all(i["category"] == "Water" for i in found["items"]), found

# User login, create, edit own complaint
login = client.post("/api/auth/login", json={"email": "user@example.com", "password": "User@123"})
assert login.status_code == 200, login.text
user_token = login.json()["access_token"]
refresh_token = login.json()["refresh_token"]
uh = {"Authorization": f"Bearer {user_token}"}
created = client.post(
    "/api/complaints",
    json={"title": "Test complaint title", "description": "This is a long enough description.",
          "category": "Road", "location": "Test Road", "priority": "High"},
    headers=uh,
)
assert created.status_code == 201, created.text
cid = created.json()["id"]
assert client.get("/api/complaints/my", headers=uh).status_code == 200

# User cannot change status or open admin stats
assert client.patch(f"/api/complaints/{cid}/status", json={"status": "Resolved"}, headers=uh).status_code == 403
assert client.get("/api/admin/stats", headers=uh).status_code == 403
assert client.get("/api/complaints/my").status_code == 401

# Refresh rotation: old refresh token must not work twice
refreshed = client.post("/api/auth/refresh", json={"refresh_token": refresh_token})
assert refreshed.status_code == 200, refreshed.text
assert client.post("/api/auth/refresh", json={"refresh_token": refresh_token}).status_code == 401

# Admin login, status change, stats, users
alogin = client.post("/api/auth/login", json={"email": "admin@example.com", "password": "Admin@123"})
ah = {"Authorization": f"Bearer {alogin.json()['access_token']}"}
assert client.patch(f"/api/complaints/{cid}/status", json={"status": "Resolved"}, headers=ah).json()["status"] == "Resolved"
stats = client.get("/api/admin/stats", headers=ah).json()
assert stats["total_complaints"] >= 13 and stats["resolved"] >= 1, stats
assert client.get("/api/admin/users", headers=ah).json()["total"] >= 2

# Delete + forgot/reset password
assert client.delete(f"/api/complaints/{cid}", headers=uh).status_code == 200
forgot = client.post("/api/auth/forgot-password", json={"email": "user@example.com"}).json()
assert "reset_token" in forgot, forgot
assert client.post(
    "/api/auth/reset-password",
    json={"token": forgot["reset_token"], "new_password": "User@123"},
).status_code == 200

# Validation error
assert client.post(
    "/api/complaints",
    json={"title": "Hi", "description": "short", "category": "Road", "location": "X"},
    headers=uh,
).status_code == 422

print("ALL BACKEND TESTS PASSED")
