from app.db.base import Base
from app.db.session import engine
import app.models  

def main():
    Base.metadata.create_all(bind=engine)

if __name__ == "__main__":
    main()