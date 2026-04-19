import os
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, Float, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import json

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./data.db")

# Fix Supabase/Render postgres:// prefix
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

# SQLite needs check_same_thread=False, PostgreSQL does not
if "sqlite" in DATABASE_URL:
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Dataset(Base):
    __tablename__ = "datasets"
    
    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)      # filename
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    rows = Column(Integer)
    columns = Column(Integer)
    column_names = Column(Text)    # JSON string
    column_types = Column(Text)    # JSON string
    records = Column(Text)         # JSON string (full data)
    profile = Column(Text)         # JSON string (stats)
    ai_summary = Column(Text)      # AI analysis text
    charts = Column(Text)          # JSON string (base64 charts)
    tags = Column(String, default="")  # e.g. "sales,2024"

class Comparison(Base):
    __tablename__ = "comparisons"
    
    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    dataset_ids = Column(Text)     # JSON array of IDs
    comparison_result = Column(Text)  # AI comparison text

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def save_dataset(db, owner_id, name, records, profile, ai_summary, charts):
    col_names = [col['name'] for col in profile.get('columns', [])] if 'columns' in profile else []
    col_types = {col['name']: col['type'] for col in profile.get('columns', [])} if 'columns' in profile else {}
    
    dataset = Dataset(
        owner_id=owner_id,
        name=name,
        rows=profile.get("rows"),
        columns=len(col_names) if col_names else profile.get("columns", 0),
        column_names=json.dumps(col_names),
        column_types=json.dumps(col_types),
        records=json.dumps(records),
        profile=json.dumps(profile),
        ai_summary=ai_summary,
        charts=json.dumps(charts),
    )
    db.add(dataset)
    db.commit()
    db.refresh(dataset)
    return dataset

def get_all_datasets(db, owner_id):
    return db.query(Dataset).filter(Dataset.owner_id == owner_id).order_by(Dataset.uploaded_at.desc()).all()

def get_dataset(db, dataset_id, owner_id):
    return db.query(Dataset).filter(Dataset.id == dataset_id, Dataset.owner_id == owner_id).first()

def delete_dataset(db, dataset_id, owner_id):
    ds = get_dataset(db, dataset_id, owner_id)
    if ds:
        db.delete(ds)
        db.commit()
        return True
    return False

def update_dataset_meta(db, dataset_id, owner_id, name=None, tags=None):
    ds = get_dataset(db, dataset_id, owner_id)
    if not ds:
        return None
    if name is not None:
        ds.name = name
    if tags is not None:
        ds.tags = tags
    db.commit()
    db.refresh(ds)
    return ds
