import logging
import pickle
import random
import warnings
import numpy as np
from pathlib import Path

logger = logging.getLogger(__name__)

# Suppress scikit-learn version mismatch and feature name warnings
warnings.filterwarnings("ignore", category=UserWarning, module="sklearn")

# Output class labels (matching your trained model's classes)
QUALITY_LABELS = ["BAD", "GOOD", "GREAT", "NEED ATTENTION", "NORMAL"]

MODEL_PATH = Path(__file__).resolve().parent.parent.parent / "models" / "lightgbm_model.pkl"

_model = None

def load_model():
    """Load the LightGBM model from disk."""
    global _model
    try:
        with open(MODEL_PATH, "rb") as f:
            _model = pickle.load(f)
        logger.info(f"LightGBM model loaded successfully from {MODEL_PATH}")
    except Exception as e:
        logger.error(f"Failed to load LightGBM model: {e}")
        _model = None

def predict_quality(
    temperature: float,
    humidity: float,
    air_quality: float,
    is_raining: bool,
    water_ph: float = None,
) -> tuple[str, float]:
    """
    Predict environment quality using the LightGBM model.
    
    Model expects features in this exact order:
      Temperature_C, Humidity_percent, Air_Quality_Index, Rain_Digital, pH_Value
    
    Returns:
        (quality_label, confidence) e.g. ("GOOD", 0.87)
    """
    global _model
    
    if _model is None:
        load_model()
    
    if _model is None:
        logger.warning("Model not available, returning default quality")
        return "NORMAL", 0.0
    
    # Use dummy pH if not provided (range 6.5 to 8.0)
    if water_ph is None:
        water_ph = round(random.uniform(6.5, 8.0), 1)
        logger.info(f"No pH sensor data — using dummy pH value: {water_ph}")
    
    # Convert raining bool to digital (0/1)
    rain_digital = 1 if is_raining else 0
    
    # Build feature array in the exact order the model expects
    features = np.array([[temperature, humidity, air_quality, rain_digital, water_ph]])
    
    try:
        prediction = _model.predict(features)
        probabilities = _model.predict_proba(features)
        
        pred_value = prediction[0]
        confidence = float(np.max(probabilities[0]))
        
        # The model may return a string label directly or an integer index
        if isinstance(pred_value, str):
            quality_label = pred_value.upper()
        else:
            predicted_class = int(pred_value)
            quality_label = QUALITY_LABELS[predicted_class] if predicted_class < len(QUALITY_LABELS) else "NORMAL"
        
        logger.info(f"ML Prediction: {quality_label} (confidence: {confidence:.2f}) | "
                     f"Input: temp={temperature}, hum={humidity}, aq={air_quality}, rain={rain_digital}, ph={water_ph}")
        
        return quality_label, confidence
        
    except Exception as e:
        logger.error(f"Prediction failed: {e}")
        return "NORMAL", 0.0


# Pre-load model at import time
load_model()
