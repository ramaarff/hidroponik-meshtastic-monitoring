from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime
from sqlalchemy.sql import func
import uuid
from app.db.database import Base

class User(Base):
    __tablename__ = "users"

    user_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    last_login_at = Column(DateTime(timezone=True), nullable=True)
    is_active = Column(Boolean, default=True)

class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    node_id = Column(String, index=True, nullable=False)
    timestamp = Column(DateTime(timezone=True), nullable=False) # From Meshtastic
    
    # Sensor Data
    temperature = Column(Float, nullable=True)
    humidity = Column(Float, nullable=True)
    air_quality = Column(Float, nullable=True)
    water_ph = Column(Float, nullable=True)
    is_raining = Column(Boolean, nullable=True)
    
    # LoRa specific
    rssi = Column(Integer, nullable=True)
    snr = Column(Float, nullable=True)
    
    # GPS specific
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    
    # ML Computed
    environment_quality = Column(String, nullable=True)
    quality_confidence = Column(Float, nullable=True)
    
    # Internal
    received_at = Column(DateTime(timezone=True), server_default=func.now())
