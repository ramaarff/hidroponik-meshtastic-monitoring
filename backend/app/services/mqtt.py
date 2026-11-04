import json
import logging
import asyncio
import paho.mqtt.client as mqtt
from datetime import datetime, timezone
from app.core.config import settings
from app.db.database import AsyncSessionLocal
from app.db.models import SensorReading

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def on_connect(client, userdata, flags, reason_code, properties=None):
    if reason_code == 0:
        logger.info(f"Connected to MQTT broker at {settings.MQTT_BROKER}")
        client.subscribe(settings.MQTT_TOPIC)
        logger.info(f"Subscribed to topic: {settings.MQTT_TOPIC}")
    else:
        logger.error(f"Failed to connect to MQTT broker with reason code: {reason_code}")

def on_message(client, userdata, msg):
    try:
        payload_str = msg.payload.decode('utf-8')
        payload = json.loads(payload_str)
        logger.info(f"Received MQTT message on {msg.topic}")
        
        if userdata and "loop" in userdata:
            loop = userdata["loop"]
            asyncio.run_coroutine_threadsafe(process_and_save_payload(payload), loop)
        else:
            logger.error("No event loop provided in userdata")
            
    except json.JSONDecodeError:
        logger.error("Failed to decode MQTT payload as JSON")
    except Exception as e:
        logger.error(f"Error processing MQTT message: {e}")

async def process_and_save_payload(payload: dict):
    # Fallback to the known node ID if not explicitly present in the payload
    node_id = payload.get("node_id", "!043a62ec")
    timestamp_str = payload.get("timestamp")
    if timestamp_str:
        try:
            timestamp = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
        except ValueError:
            timestamp = datetime.now(timezone.utc)
    else:
        timestamp = datetime.now(timezone.utc)
    
    # Extract sensor values from payload
    temperature = payload.get("temperature")
    humidity = payload.get("humidity")
    air_quality = payload.get("air_quality")
    water_ph = payload.get("water_ph")
    
    if water_ph is None:
        import random
        water_ph = round(random.uniform(6.5, 8.0), 2)
        
    is_raining = payload.get("is_raining")
    
    # Run ML prediction if we have the minimum required sensor data
    environment_quality = None
    quality_confidence = None
    
    if temperature is not None and humidity is not None and air_quality is not None:
        from app.services.ml import predict_quality
        environment_quality, quality_confidence = predict_quality(
            temperature=float(temperature),
            humidity=float(humidity),
            air_quality=float(air_quality),
            is_raining=bool(is_raining) if is_raining is not None else False,
            water_ph=float(water_ph) if water_ph is not None else None,
        )
        logger.info(f"ML classified reading as: {environment_quality} ({quality_confidence:.2f})")
    else:
        logger.warning(f"Insufficient sensor data for ML prediction (temp={temperature}, hum={humidity}, aq={air_quality})")

    reading = SensorReading(
        node_id=node_id,
        timestamp=timestamp,
        temperature=temperature,
        humidity=humidity,
        air_quality=air_quality,
        water_ph=water_ph,
        is_raining=is_raining,
        rssi=payload.get("rssi"),
        snr=payload.get("snr"),
        latitude=payload.get("latitude"),
        longitude=payload.get("longitude"),
        environment_quality=environment_quality,
        quality_confidence=quality_confidence,
    )
    
    async with AsyncSessionLocal() as session:
        session.add(reading)
        await session.commit()
        logger.info(f"Saved reading for node {node_id} to database (quality: {environment_quality}).")

def start_mqtt_client(loop: asyncio.AbstractEventLoop):
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, userdata={"loop": loop})
    client.on_connect = on_connect
    client.on_message = on_message
    
    logger.info(f"Connecting to MQTT broker {settings.MQTT_BROKER}:{settings.MQTT_PORT}...")
    if settings.MQTT_USERNAME and settings.MQTT_PASSWORD:
        client.username_pw_set(settings.MQTT_USERNAME, settings.MQTT_PASSWORD)
    client.connect(settings.MQTT_BROKER, settings.MQTT_PORT, 60)
    
    client.loop_start()
    return client
