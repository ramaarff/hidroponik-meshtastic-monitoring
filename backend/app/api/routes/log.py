from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
import csv
from io import StringIO
from fastapi.responses import StreamingResponse

from app.api.deps import SessionDep, CurrentUser
from app.db.models import SensorReading

router = APIRouter()

@router.get("", response_model=dict)
async def get_log(
    session: SessionDep,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=1000),
    node_id: Optional[str] = None,
    quality: Optional[str] = None,
) -> Any:
    """
    Paginated data log with optional filtering.
    """
    stmt = select(SensorReading).order_by(SensorReading.timestamp.desc())
    
    if node_id:
        stmt = stmt.where(SensorReading.node_id == node_id)
    if quality:
        stmt = stmt.where(SensorReading.environment_quality == quality)
        
    offset = (page - 1) * limit
    paginated_stmt = stmt.offset(offset).limit(limit)
    
    result = await session.execute(paginated_stmt)
    readings = result.scalars().all()
    
    return {
        "page": page,
        "limit": limit,
        "data": readings
    }

@router.get("/export")
async def export_log(
    session: SessionDep,
    current_user: CurrentUser,
    node_id: Optional[str] = None,
) -> Any:
    """
    Export filtered data as CSV.
    """
    stmt = select(SensorReading).order_by(SensorReading.timestamp.desc()).limit(2000)
    if node_id:
        stmt = stmt.where(SensorReading.node_id == node_id)
        
    result = await session.execute(stmt)
    readings = result.scalars().all()
    
    output = StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "id", "node_id", "timestamp", "temperature", "humidity", 
        "air_quality", "water_ph", "is_raining", "rssi", "snr", 
        "environment_quality", "quality_confidence"
    ])
    
    for r in readings:
        writer.writerow([
            r.id, r.node_id, r.timestamp, r.temperature, r.humidity,
            r.air_quality, r.water_ph, r.is_raining, r.rssi, r.snr,
            r.environment_quality, r.quality_confidence
        ])
    
    response = StreamingResponse(iter([output.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=export.csv"
    return response
