from typing import Any
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.api.deps import SessionDep, CurrentUser
from app.db.models import SensorReading
from app.schemas.sensor import DashboardSummary

router = APIRouter()

@router.get("", response_model=DashboardSummary)
async def get_summary(session: SessionDep, current_user: CurrentUser) -> Any:
    """
    Get aggregated summary statistics.
    """
    result = await session.execute(
        select(
            func.count(func.distinct(SensorReading.node_id)).label("nodes"),
            func.avg(SensorReading.temperature).label("avg_temp"),
            func.avg(SensorReading.humidity).label("avg_hum"),
            func.avg(SensorReading.water_ph).label("avg_ph"),
            func.min(SensorReading.rssi).label("worst_rssi")
        )
    )
    row = result.first()
    
    # Calculate basic quality string
    quality = "GOOD"
    if row and row.avg_ph:
        if row.avg_ph < 5.5 or row.avg_ph > 6.5:
            quality = "NEED ATTENTION"
            
    return DashboardSummary(
        total_active_nodes=row.nodes if row and row.nodes else 0,
        average_temperature=row.avg_temp if row else None,
        average_humidity=row.avg_hum if row else None,
        average_water_ph=row.avg_ph if row else None,
        worst_rssi=row.worst_rssi if row else None,
        overall_quality=quality
    )
