from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, List

class SensorReadingBase(BaseModel):
    node_id: str
    timestamp: datetime
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    air_quality: Optional[float] = None
    water_ph: Optional[float] = None
    is_raining: Optional[bool] = None
    rssi: Optional[int] = None
    snr: Optional[float] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    environment_quality: Optional[str] = None
    quality_confidence: Optional[float] = None
    received_at: datetime

class SensorReadingResponse(SensorReadingBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

class NodeSummary(BaseModel):
    node_id: str
    latest_reading: Optional[SensorReadingResponse]
    
class DashboardSummary(BaseModel):
    total_active_nodes: int
    average_temperature: Optional[float]
    average_humidity: Optional[float]
    average_water_ph: Optional[float]
    worst_rssi: Optional[int]
    overall_quality: str
