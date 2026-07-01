from typing import Optional
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Hidroponik Meshtastic Monitoring"
    API_V1_STR: str = "/api"
    
    # Database
    DATABASE_URL: str
    
    # Security
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    
    # MQTT
    MQTT_BROKER: str = "mqtt.meshtastic.org"
    MQTT_PORT: int = 1883
    MQTT_TOPIC: str = "msh/MY_919/2/json/LongFast/!043a62ec/Telemetry_App"
    MQTT_USERNAME: Optional[str] = "meshdev"
    MQTT_PASSWORD: Optional[str] = "large4cats"
    
    model_config = {"env_file": ".env"}

settings = Settings()
