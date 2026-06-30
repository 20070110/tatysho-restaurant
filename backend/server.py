from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import asyncio
import httpx
import resend
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone, timedelta


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

ADMIN_EMAILS = {e.strip().lower() for e in os.environ.get('ADMIN_EMAILS', '').split(',') if e.strip()}
RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
OWNER_EMAIL = os.environ.get('OWNER_EMAIL', '')
if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ---------------- Models ----------------
class MenuItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str
    name: str
    description: Optional[str] = ""
    weight: Optional[str] = ""
    price: int
    order: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class MenuItemCreate(BaseModel):
    category: str
    name: str
    description: Optional[str] = ""
    weight: Optional[str] = ""
    price: int
    order: int = 0


class MenuItemUpdate(BaseModel):
    category: Optional[str] = None
    name: Optional[str] = None
    description: Optional[str] = None
    weight: Optional[str] = None
    price: Optional[int] = None
    order: Optional[int] = None


class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str = "table"  # "table" or "banquet"
    name: str
    phone: str
    date: Optional[str] = ""
    time: Optional[str] = ""
    guests: Optional[int] = 0
    event_type: Optional[str] = ""  # for banquet
    comment: Optional[str] = ""
    status: str = "new"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class BookingCreate(BaseModel):
    type: str = "table"
    name: str
    phone: str
    date: Optional[str] = ""
    time: Optional[str] = ""
    guests: Optional[int] = 0
    event_type: Optional[str] = ""
    comment: Optional[str] = ""


class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    author: str
    text: str
    rating: float = 5.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ---------------- Auth helpers ----------------
async def get_session_token(request: Request) -> Optional[str]:
    token = request.cookies.get("session_token")
    if token:
        return token
    auth_header = request.headers.get("Authorization") or request.headers.get("authorization")
    if auth_header and auth_header.lower().startswith("bearer "):
        return auth_header.split(" ", 1)[1].strip()
    return None


async def get_current_user(request: Request) -> dict:
    token = await get_session_token(request)
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    session = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    expires_at = session.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at and expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if not user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


# ---------------- Auth endpoints ----------------
@api_router.post("/auth/session")
async def create_session(request: Request, response: Response):
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")

    async with httpx.AsyncClient(timeout=15) as hx:
        r = await hx.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id},
        )
        if r.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session_id")
        data = r.json()

    email = (data.get("email") or "").lower()
    name = data.get("name") or ""
    picture = data.get("picture") or ""
    session_token = data.get("session_token")
    if not session_token or not email:
        raise HTTPException(status_code=502, detail="Invalid auth response")

    is_admin = email in ADMIN_EMAILS

    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": name, "picture": picture, "is_admin": is_admin}},
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "is_admin": is_admin,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })

    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc),
    })

    response.set_cookie(
        key="session_token",
        value=session_token,
        max_age=7 * 24 * 60 * 60,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
    )
    return {"user_id": user_id, "email": email, "name": name, "picture": picture, "is_admin": is_admin}


@api_router.get("/auth/me")
async def auth_me(user: dict = Depends(get_current_user)):
    return {
        "user_id": user["user_id"],
        "email": user["email"],
        "name": user.get("name", ""),
        "picture": user.get("picture", ""),
        "is_admin": bool(user.get("is_admin")),
    }


@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = await get_session_token(request)
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/", samesite="none", secure=True)
    return {"ok": True}


# ---------------- Menu endpoints ----------------
MENU_CATEGORIES_ORDER = [
    "Сніданки", "Перші страви", "Салати", "Основні страви", "Мангал", "Закуски",
]


@api_router.get("/menu")
async def list_menu():
    items = await db.menu_items.find({}, {"_id": 0}).to_list(2000)
    items.sort(key=lambda i: (MENU_CATEGORIES_ORDER.index(i["category"]) if i.get("category") in MENU_CATEGORIES_ORDER else 99, i.get("order", 0), i.get("name", "")))
    return {"categories": MENU_CATEGORIES_ORDER, "items": items}


@api_router.post("/menu", response_model=MenuItem)
async def create_menu_item(payload: MenuItemCreate, _: dict = Depends(require_admin)):
    item = MenuItem(**payload.model_dump())
    doc = item.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.menu_items.insert_one(doc)
    return item


@api_router.patch("/menu/{item_id}")
async def update_menu_item(item_id: str, payload: MenuItemUpdate, _: dict = Depends(require_admin)):
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update:
        raise HTTPException(status_code=400, detail="No fields to update")
    result = await db.menu_items.update_one({"id": item_id}, {"$set": update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    item = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    return item


@api_router.delete("/menu/{item_id}")
async def delete_menu_item(item_id: str, _: dict = Depends(require_admin)):
    result = await db.menu_items.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"ok": True}


# ---------------- Booking endpoints ----------------
@api_router.post("/bookings", response_model=Booking)
async def create_booking(payload: BookingCreate):
    booking = Booking(**payload.model_dump())
    doc = booking.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.bookings.insert_one(doc)
    # Fire-and-forget email notification to owner
    if RESEND_API_KEY and OWNER_EMAIL:
        asyncio.create_task(_send_booking_email(booking))
    return booking


async def _send_booking_email(b: Booking):
    try:
        kind = "Банкет" if b.type == "banquet" else "Столик"
        rows = [
            ("Тип заявки", kind),
            ("Ім'я", b.name),
            ("Телефон", b.phone),
            ("Дата", b.date or "—"),
            ("Час", b.time or "—"),
            ("Кількість гостей", str(b.guests or "—")),
            ("Подія", b.event_type or "—"),
            ("Коментар", b.comment or "—"),
        ]
        html = (
            "<div style=\"font-family:Georgia,serif;background:#0A0808;color:#FDFBF7;padding:32px;\">"
            "<h2 style=\"color:#D4AF37;margin:0 0 8px;\">ТА ТИ ШО — нова заявка</h2>"
            f"<p style=\"color:#D4C9C5;margin:0 0 24px;\">{kind} · {b.created_at.strftime('%d.%m.%Y %H:%M')}</p>"
            "<table style=\"width:100%;border-collapse:collapse;\">"
            + "".join(
                f"<tr><td style=\"padding:8px 12px;border-bottom:1px solid rgba(212,175,55,0.2);color:#D4AF37;width:200px;text-transform:uppercase;font-size:12px;letter-spacing:1.5px;\">{k}</td>"
                f"<td style=\"padding:8px 12px;border-bottom:1px solid rgba(212,175,55,0.2);color:#FDFBF7;\">{v}</td></tr>"
                for k, v in rows
            )
            + "</table></div>"
        )
        params = {
            "from": SENDER_EMAIL,
            "to": [OWNER_EMAIL],
            "subject": f"ТА ТИ ШО — нова заявка ({kind}) від {b.name}",
            "html": html,
        }
        await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Booking notification sent to {OWNER_EMAIL}")
    except Exception as e:
        logger.error(f"Resend send failed: {e}")


@api_router.get("/admin/bookings")
async def list_bookings(_: dict = Depends(require_admin)):
    items = await db.bookings.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return items


@api_router.patch("/admin/bookings/{booking_id}")
async def update_booking_status(booking_id: str, payload: dict, _: dict = Depends(require_admin)):
    status = payload.get("status")
    if status not in {"new", "confirmed", "rejected", "done"}:
        raise HTTPException(status_code=400, detail="Invalid status")
    result = await db.bookings.update_one({"id": booking_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {"ok": True}


@api_router.delete("/admin/bookings/{booking_id}")
async def delete_booking(booking_id: str, _: dict = Depends(require_admin)):
    result = await db.bookings.delete_one({"id": booking_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {"ok": True}


# ---------------- Reviews ----------------
@api_router.get("/reviews")
async def list_reviews():
    items = await db.reviews.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return items


class ReviewCreate(BaseModel):
    author: str
    text: str
    rating: float = 5.0


@api_router.post("/admin/reviews", response_model=Review)
async def create_review(payload: ReviewCreate, _: dict = Depends(require_admin)):
    r = Review(**payload.model_dump())
    doc = r.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.reviews.insert_one(doc)
    return r


@api_router.delete("/admin/reviews/{review_id}")
async def delete_review(review_id: str, _: dict = Depends(require_admin)):
    result = await db.reviews.delete_one({"id": review_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Review not found")
    return {"ok": True}


# ---------------- Site content (About) ----------------
DEFAULT_ABOUT = {
    "title": "Місце, де смак зустрічає традицію.",
    "paragraph1": "ТА ТИ ШО — це місце, де поєднуються традиційні українські рецепти, європейська кухня та сучасна подача. Ми створили простір для сімейного відпочинку, романтичних вечорів, дружніх зустрічей, ділових обідів та святкування важливих подій.",
    "paragraph2": "У нас затишна атмосфера, великі порції, уважний сервіс і страви, які хочеться замовляти знову.",
}


@api_router.get("/content/about")
async def get_about():
    doc = await db.site_content.find_one({"key": "about"}, {"_id": 0})
    if not doc:
        return DEFAULT_ABOUT
    return {k: v for k, v in doc.items() if k != "key"}


class AboutUpdate(BaseModel):
    title: str
    paragraph1: str
    paragraph2: str


@api_router.put("/admin/content/about")
async def update_about(payload: AboutUpdate, _: dict = Depends(require_admin)):
    data = payload.model_dump()
    await db.site_content.update_one(
        {"key": "about"},
        {"$set": {**data, "key": "about"}},
        upsert=True,
    )
    return data


# ---------------- Seed ----------------
SEED_MENU = [
    ("Сніданки", "Шакшука", "Тушковані томати з яйцем, спеціями та зеленню", "320 г", 235),
    ("Сніданки", "Англійський сніданок", "Яєчня, бекон, ковбаски, гриби, томати, квасоля", "450 г", 350),
    ("Сніданки", "Панкейки з ягідним та карамельним соусом", "М'які панкейки з домашніми соусами", "280 г", 245),
    ("Сніданки", "Панкейки з солоною карамеллю та морозивом", "Тёплі панкейки, кулька морозива, солона карамель", "300 г", 320),
    ("Сніданки", "Панкейки з лососем, сиром та беконом", "Солона версія панкейків з лососем та беконом", "320 г", 295),
    ("Сніданки", "Сирники з ягідним соусом", "Класичні домашні сирники", "260 г", 270),
    ("Сніданки", "Сирники з солоною карамеллю", "Сирники з соусом солона карамель", "280 г", 320),
    ("Сніданки", "Сирники з трьома соусами та лососем", "Трио соусів та слабосолоний лосось", "320 г", 350),
    ("Сніданки", "Омлет з беконом та сиром", "Пухкий омлет, бекон, твердий сир", "260 г", 270),
    ("Сніданки", "Брускета з лососем", "Хрустка чіабата, крем-сир, лосось, рукола", "240 г", 410),
    ("Сніданки", "Брускета з хамоном", "Чіабата, хамон, в'ялені томати, пармезан", "230 г", 305),
    ("Перші страви", "Грибний крем-суп", "Шовковистий крем-суп з білих грибів", "320 г", 270),
    ("Перші страви", "Курячий бульйон", "Прозорий курячий бульйон з локшиною", "350 г", 160),
    ("Перші страви", "Бульйон з фрикадельками", "Бульйон з ніжними м'ясними фрикадельками", "350 г", 190),
    ("Перші страви", "Борщ зі свинячим ребром", "Класичний український борщ з ребром, пампушками та салом", "400 г", 350),
    ("Перші страви", "Гаспачо з креветками", "Холодний томатний суп з тигровими креветками", "320 г", 340),
    ("Перші страви", "Окрошка з куркою", "Холодний літній суп на квасі", "350 г", 230),
    ("Перші страви", "Окрошка з лососем", "Освіжаюча окрошка зі слабосолоним лососем", "350 г", 270),
    ("Салати", "Цезар з куркою", "Романо, курка гриль, пармезан, сухарики, соус цезар", "260 г", 295),
    ("Салати", "Цезар з лососем", "Романо, лосось, пармезан, сухарики, соус цезар", "270 г", 355),
    ("Салати", "Теплий салат з телятиною", "Мікс салатів, томати чері, телятина, бальзамік", "280 г", 520),
    ("Салати", "Салат з тигровими креветками", "Мікс зелені, авокадо, тигрові креветки, цитрусова заправка", "270 г", 520),
    ("Салати", "Грецький салат з фетою", "Огірок, томат, перець, маслини, фета, олія оливкова", "290 г", 320),
    ("Салати", "Салат з хамоном та сиром камамбер", "Мікс салатів, хамон, камамбер, груша, горіхи", "260 г", 390),
    ("Основні страви", "Картопляні оладки з лососем", "Хрустка деруни-основа, крем-сир, лосось", "260 г", 340),
    ("Основні страви", "Картопляні оладки з беконом", "Деруни з хрустким беконом і сметаною", "260 г", 230),
    ("Основні страви", "Фреш бургер", "Котлета з яловичини, чеддер, томат, соус", "330 г", 320),
    ("Основні страви", "Бургер з креветкою гриль", "Тигрові креветки, цитрусовий соус, мікс салатів", "320 г", 310),
    ("Основні страви", "Паста Болоньєзе", "Спагеті з м'ясним соусом болоньєзе", "320 г", 280),
    ("Основні страви", "Паста Карбонара", "Спагеті з беконом, вершками та пармезаном", "320 г", 280),
    ("Основні страви", "Паста з морепродуктами", "Спагеті з мікс морепродуктів у вершково-томатному соусі", "330 г", 415),
    ("Основні страви", "Різото з морепродуктами", "Кремове різото з морепродуктами та пармезаном", "320 г", 460),
    ("Основні страви", "Деруни", "Хрустки картопляні деруни зі сметаною", "260 г", 250),
    ("Основні страви", "Картопляне пюре з грибами", "Ніжне пюре з печерицями у вершковому соусі", "300 г", 210),
    ("Мангал", "Бринза на грилі", "Запечена бринза з томатами та зеленню", "240 г", 320),
    ("Мангал", "Бургер з курячим стейком", "Соковитий курячий стейк, сир, овочі", "320 г", 330),
    ("Мангал", "Свинячі ребра", "Свинячі ребра у фірмовому маринаді", "380 г", 500),
    ("Мангал", "Стейк Рібай", "Соковитий стейк з мармурової яловичини", "300 г", 495),
    ("Мангал", "Стейк зі свинячої ошийки", "Класичний стейк з ошийки на грилі", "300 г", 399),
    ("Мангал", "Курячий стейк з пюре", "Філе на грилі з картопляним пюре", "320 г", 310),
    ("Мангал", "Філе дорадо з овочами гриль", "Дорадо філе з овочами на вугіллі", "320 г", 470),
    ("Мангал", "Лаваш з сиром", "Хрусткий лаваш з сиром та зеленню", "240 г", 230),
    ("Мангал", "Аргентинські креветки", "Соковиті креветки на грилі з цитрусом", "260 г", 560),
    ("Закуски", "Креветки панко", "Креветки в хрусткій паніровці панко", "180 г", 330),
    ("Закуски", "Картопля фрі", "Хрустка картопля фрі з соусом", "180 г", 140),
    ("Закуски", "Батат фрі", "Хрустки шматочки солодкого батату", "180 г", 190),
    ("Закуски", "Сирні палички", "Палички з моцарели в хрусткій паніровці", "180 г", 250),
    ("Закуски", "Цибулеві кільця", "Кільця цибулі в хрусткій паніровці", "180 г", 140),
    ("Закуски", "Курячі байтси", "Соковиті курячі шматочки з соусом", "200 г", 230),
    ("Закуски", "Пивна тарілка", "Асорті закусок до пива", "650 г", 780),
    ("Закуски", "Курячі палички", "Класичні курячі стрипси з соусом", "200 г", 190),
    ("Закуски", "М'ясне плато", "Асорті м'ясних деликатесів", "320 г", 450),
    ("Закуски", "Сирне плато", "Асорті сирів з медом та горіхами", "320 г", 450),
]

SEED_REVIEWS = [
    ("Олена К.", "Дуже затишно, неймовірний борщ і обслуговування на висоті. Повернемось!", 5),
    ("Андрій М.", "Святкували день народження — банкет організували бездоганно.", 5),
    ("Ірина С.", "Сирники як у бабусі, але подача — преміум. Цезар з лососем — топ.", 4.5),
    ("Михайло Р.", "Стейк Рібай готують професійно. Атмосфера тепла і камерна.", 5),
    ("Катерина В.", "Чудовий бізнес-ланч. Швидко, смачно, по-домашньому.", 4),
    ("Дмитро Л.", "Тераса влітку — кращого місця в Білогородці не знайти.", 4.5),
]


@app.on_event("startup")
async def seed_database():
    if await db.menu_items.count_documents({}) == 0:
        for i, (cat, name, desc, weight, price) in enumerate(SEED_MENU):
            item = MenuItem(category=cat, name=name, description=desc, weight=weight, price=price, order=i)
            doc = item.model_dump()
            doc["created_at"] = doc["created_at"].isoformat()
            await db.menu_items.insert_one(doc)
        logger.info(f"Seeded {len(SEED_MENU)} menu items")
    if await db.reviews.count_documents({}) == 0:
        for author, text, rating in SEED_REVIEWS:
            r = Review(author=author, text=text, rating=rating)
            doc = r.model_dump()
            doc["created_at"] = doc["created_at"].isoformat()
            await db.reviews.insert_one(doc)
        logger.info(f"Seeded {len(SEED_REVIEWS)} reviews")


@api_router.get("/")
async def root():
    return {"message": "ТА ТИ ШО API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
