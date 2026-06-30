"""Backend tests for ТА ТИ ШО restaurant API."""
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://tatysho-premium.preview.emergentagent.com').rstrip('/')
TOKEN = os.environ.get('TEST_TOKEN', '')


@pytest.fixture(scope="session")
def admin_headers():
    return {"Authorization": f"Bearer {TOKEN}"}


# ---------- Menu (public) ----------
def test_menu_returns_categories_and_items():
    r = requests.get(f"{BASE_URL}/api/menu")
    assert r.status_code == 200
    data = r.json()
    assert "categories" in data and "items" in data
    assert len(data["categories"]) == 6
    assert len(data["items"]) >= 53
    # sorting: first item must be in category 'Сніданки'
    assert data["items"][0]["category"] == "Сніданки"


# ---------- Reviews ----------
def test_reviews_returns_seeded():
    r = requests.get(f"{BASE_URL}/api/reviews")
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list) and len(items) >= 6
    assert "author" in items[0] and "text" in items[0]


# ---------- Bookings (public POST) ----------
def test_create_table_booking():
    payload = {"type": "table", "name": "TEST_User", "phone": "+380000000001",
               "date": "2026-02-01", "time": "19:00", "guests": 2, "comment": "test"}
    r = requests.post(f"{BASE_URL}/api/bookings", json=payload)
    assert r.status_code == 200
    data = r.json()
    assert data["name"] == "TEST_User" and data["type"] == "table"
    assert "id" in data and data["status"] == "new"
    pytest.table_booking_id = data["id"]


def test_create_banquet_booking():
    payload = {"type": "banquet", "name": "TEST_Banq", "phone": "+380000000002",
               "date": "2026-03-01", "guests": 30, "event_type": "Весілля"}
    r = requests.post(f"{BASE_URL}/api/bookings", json=payload)
    assert r.status_code == 200
    data = r.json()
    assert data["type"] == "banquet" and data["event_type"] == "Весілля"
    pytest.banquet_booking_id = data["id"]


# ---------- Auth ----------
def test_auth_me_no_session():
    r = requests.get(f"{BASE_URL}/api/auth/me")
    assert r.status_code == 401


def test_auth_me_with_token(admin_headers):
    r = requests.get(f"{BASE_URL}/api/auth/me", headers=admin_headers)
    assert r.status_code == 200
    data = r.json()
    assert data["email"] == "tatysho.rest@gmail.com"
    assert data["is_admin"] is True


# ---------- Admin bookings ----------
def test_admin_bookings_no_auth():
    r = requests.get(f"{BASE_URL}/api/admin/bookings")
    assert r.status_code == 401


def test_admin_bookings_with_auth(admin_headers):
    r = requests.get(f"{BASE_URL}/api/admin/bookings", headers=admin_headers)
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_admin_patch_booking(admin_headers):
    bid = getattr(pytest, 'table_booking_id', None)
    assert bid
    r = requests.patch(f"{BASE_URL}/api/admin/bookings/{bid}",
                       json={"status": "confirmed"}, headers=admin_headers)
    assert r.status_code == 200
    # Verify
    r2 = requests.get(f"{BASE_URL}/api/admin/bookings", headers=admin_headers)
    found = [b for b in r2.json() if b["id"] == bid]
    assert found and found[0]["status"] == "confirmed"


def test_admin_delete_booking(admin_headers):
    bid = getattr(pytest, 'banquet_booking_id', None)
    assert bid
    r = requests.delete(f"{BASE_URL}/api/admin/bookings/{bid}", headers=admin_headers)
    assert r.status_code == 200
    r2 = requests.get(f"{BASE_URL}/api/admin/bookings", headers=admin_headers)
    assert not any(b["id"] == bid for b in r2.json())


# ---------- Menu admin CRUD ----------
def test_menu_create_no_auth():
    r = requests.post(f"{BASE_URL}/api/menu", json={"category": "Закуски", "name": "X", "price": 1})
    assert r.status_code == 401


def test_menu_admin_crud(admin_headers):
    payload = {"category": "Закуски", "name": "TEST_Item", "description": "d", "weight": "100 г", "price": 99, "order": 999}
    r = requests.post(f"{BASE_URL}/api/menu", json=payload, headers=admin_headers)
    assert r.status_code == 200
    item = r.json()
    iid = item["id"]
    assert item["name"] == "TEST_Item"
    # patch
    r = requests.patch(f"{BASE_URL}/api/menu/{iid}", json={"price": 111}, headers=admin_headers)
    assert r.status_code == 200 and r.json()["price"] == 111
    # delete
    r = requests.delete(f"{BASE_URL}/api/menu/{iid}", headers=admin_headers)
    assert r.status_code == 200
    # Cleanup test table booking
    bid = getattr(pytest, 'table_booking_id', None)
    if bid:
        requests.delete(f"{BASE_URL}/api/admin/bookings/{bid}", headers=admin_headers)
