from app.db.session import SessionLocal


def get_db():
    db = SessionLocal()
    try:
        # commit all pending changes from one request as a transaction.
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
