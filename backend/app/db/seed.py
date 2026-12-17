"""Seed products into DB. Run once: python -m app.db.seed"""
from sqlalchemy import select
from app.db.session import SessionLocal
from app.models.product import Product

PRODUCTS = [
    {"code": "stt", "name": "Speech-to-Text", "metering_unit": "audio_seconds", "price_per_unit": 1},
    {"code": "tts", "name": "Text-to-Speech", "metering_unit": "characters", "price_per_unit": 1},
    {"code": "sts", "name": "Speech-to-Speech", "metering_unit": "audio_seconds", "price_per_unit": 2},
    {"code": "realtime", "name": "Realtime Voice", "metering_unit": "session_seconds", "price_per_unit": 5},
    {"code": "memory", "name": "Conversation Memory", "metering_unit": "records", "price_per_unit": 1},
    {"code": "tasks", "name": "Verified Voice Tasks", "metering_unit": "executions", "price_per_unit": 10},
]


def main():
    db = SessionLocal()
    try:
        for p in PRODUCTS:
            existing = db.scalar(select(Product).where(Product.code == p["code"]))
            if existing:
                print(f"  ℹ️  {p['code']} already exists")
                continue
            db.add(Product(**p))
            print(f"  ✅ {p['code']} added")
        db.commit()
        print("\n✅ Products seeded")
    finally:
        db.close()


if __name__ == "__main__":
    main()
