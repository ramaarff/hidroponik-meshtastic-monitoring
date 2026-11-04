from typing import Optional, List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Hidroponik Meshtastic Monitoring"
    API_V1_STR: str = "/api/v1"
    
    # Database
    DATABASE_URL: str
    DATABASE_USE_SSL: bool = False  # Set True for Supabase (requires SSL)
    
    # Security
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    
    # CORS — comma-separated list of allowed frontend origins
    # e.g. "https://your-app.vercel.app,http://localhost:5173"
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://localhost"
    
    # MQTT (disabled for now, kept for future use)
    MQTT_BROKER: str = "mqtt.meshtastic.org"
    MQTT_PORT: int = 1883
    MQTT_TOPIC: str = "msh/MY_919/2/json/LongFast/!043a62ec"
    MQTT_USERNAME: Optional[str] = "meshdev"
    MQTT_PASSWORD: Optional[str] = "large4cats"
    
    def get_allowed_origins(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]
    
    model_config = {"env_file": ".env"}

settings = Settings()
