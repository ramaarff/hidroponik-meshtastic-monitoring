import asyncio
import random
import logging
import warnings
from datetime import datetime, timezone
from app.db.database import AsyncSessionLocal
from app.db.models import SensorReading

logger = logging.getLogger(__name__)

# Suppress scikit-learn version warnings (from any transitive imports)
warnings.filterwarnings("ignore", category=UserWarning, module="sklearn")



async def dummy_data_loop():
    """Generate dummy sensor data every 30 minutes and save to DB."""
    logger.info("Starting dummy data generator. Will insert dummy data every 30 minutes.")
    await asyncio.sleep(3)
    
    while True:
        try:
            condition = random.choice(["Good", "Normal", "Bad"])
            
            if condition == "Good":
                temperature = round(random.uniform(20.0, 25.0), 1)
                humidity = round(random.uniform(40.0, 60.0), 1)
                air_quality = round(random.uniform(0.0, 50.0), 1)
                water_ph = round(random.uniform(5.5, 6.5), 2)
                is_raining = False
            elif condition == "Normal":
                temperature = round(random.uniform(25.0, 30.0), 1)
                humidity = round(random.uniform(60.0, 70.0), 1)
                air_quality = round(random.uniform(50.0, 100.0), 1)
                water_ph = round(random.uniform(6.5, 7.5), 2)
                is_raining = False
            else:  # Bad
                temperature = round(random.uniform(30.0, 40.0), 1)
                humidity = round(random.uniform(70.0, 100.0), 1)
                air_quality = round(random.uniform(100.0, 300.0), 1)
                water_ph = round(random.choice([random.uniform(4.0, 5.5), random.uniform(7.5, 9.0)]), 2)
                is_raining = True

            rain_digital = 1 if is_raining else 0
            rssi = random.randint(-110, -50)
            snr = round(random.uniform(-10.0, 10.0), 1)
            
            # Directly assign quality label based on the targeted condition
            # (not the ML model output, so we always get exactly Good/Normal/Bad)
            environment_quality = condition.upper()
            quality_confidence = round(random.uniform(0.75, 0.99), 2)
            
            logger.info(
                f"Dummy data generated | condition={condition} | "
                f"temp={temperature} hum={humidity} aq={air_quality} ph={water_ph} rain={is_raining} | "
                f"quality: {environment_quality} ({quality_confidence:.2f})"
            )
            
            reading = SensorReading(
                node_id="!043a62ec",
                timestamp=datetime.now(timezone.utc),
                temperature=temperature,
                humidity=humidity,
                air_quality=air_quality,
                water_ph=water_ph,
                is_raining=is_raining,
                rssi=rssi,
                snr=snr,
                latitude=-2.977668,
                longitude=104.707112,
                environment_quality=environment_quality,
                quality_confidence=quality_confidence,
            )
            
            async with AsyncSessionLocal() as session:
                session.add(reading)
                await session.commit()
                logger.info(f"Saved dummy reading to database (quality: {environment_quality})")

        except asyncio.CancelledError:
            break
        except Exception as e:
            logger.error(f"Error in dummy data generator: {e}")
        
        # Sleep for 30 minutes
        await asyncio.sleep(30 * 60)
