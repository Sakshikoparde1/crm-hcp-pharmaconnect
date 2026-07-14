from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_name = Column(String(255), nullable=False)
    hcp_specialty = Column(String(255))
    interaction_type = Column(String(100))
    date = Column(String(50))
    time = Column(String(50))
    location = Column(String(255))
    notes = Column(Text)
    summary = Column(Text)
    follow_up = Column(Text)
    materials_shared = Column(String(255))
    samples_distributed = Column(String(255))
    sentiment = Column(String(50))
    compliance_status = Column(String(50), default="Pending")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class HCP(Base):
    __tablename__ = "hcps"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    specialty = Column(String(255))
    hospital = Column(String(255))
    location = Column(String(255))
    email = Column(String(255))
    phone = Column(String(50))

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    Base.metadata.create_all(bind=engine)
    # Seed some HCPs
    db = SessionLocal()
    if db.query(HCP).count() == 0:
        hcps = [
            HCP(name="Dr. Aisha Patel", specialty="Cardiologist", hospital="Apollo Hospital", location="Mumbai"),
            HCP(name="Dr. Raj Mehta", specialty="Oncologist", hospital="Tata Memorial", location="Mumbai"),
            HCP(name="Dr. Priya Sharma", specialty="Neurologist", hospital="AIIMS", location="Delhi"),
            HCP(name="Dr. Suresh Kumar", specialty="Diabetologist", hospital="Fortis", location="Bangalore"),
            HCP(name="Dr. Neha Singh", specialty="Pulmonologist", hospital="Max Hospital", location="Delhi"),
        ]
        db.add_all(hcps)
        db.commit()
    db.close()
