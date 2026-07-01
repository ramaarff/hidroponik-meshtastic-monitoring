from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.api.deps import SessionDep, CurrentUser
from app.db.models import SensorReading
from app.schemas.sensor import SensorReadingResponse, NodeSummary

router = APIRouter()

@router.get("", response_model=List[NodeSummary])
async def get_nodes(session: SessionDep, current_user: CurrentUser) -> Any:
    """
    List all active nodes with their latest readings.
    """
    # Using Postgres DISTINCT ON to get the latest reading per node_id
    stmt = (
        select(SensorReading)
        .distinct(SensorReading.node_id)
        .order_by(SensorReading.node_id, SensorReading.timestamp.desc())
    )
    result = await session.execute(stmt)
    latest_readings = result.scalars().all()
    
    nodes = []
    for reading in latest_readings:
        nodes.append(NodeSummary(
            node_id=reading.node_id,
            latest_reading=reading
        ))
    return nodes

@router.get("/{node_id}", response_model=SensorReadingResponse)
async def get_node_latest(node_id: str, session: SessionDep, current_user: CurrentUser) -> Any:
    """
    Get latest data for a specific node.
    """
    stmt = (
        select(SensorReading)
        .where(SensorReading.node_id == node_id)
        .order_by(SensorReading.timestamp.desc())
        .limit(1)
    )
    result = await session.execute(stmt)
    reading = result.scalars().first()
    if not reading:
        raise HTTPException(status_code=404, detail="Node not found or no data available")
    return reading

@router.get("/{node_id}/history", response_model=List[SensorReadingResponse])
async def get_node_history(
    node_id: str,
    session: SessionDep,
    current_user: CurrentUser,
    limit: int = Query(24, description="Number of historical records to fetch"),
) -> Any:
    """
    Get time-series data for a node.
    """
    stmt = (
        select(SensorReading)
        .where(SensorReading.node_id == node_id)
        .order_by(SensorReading.timestamp.desc())
        .limit(limit)
    )
    result = await session.execute(stmt)
    readings = result.scalars().all()
    return readings
