# try_load_unsafe.py
import keras
# MUST enable unsafe deserialization before loading
keras.config.enable_unsafe_deserialization()

from keras.models import load_model

MODEL_PATH = "facenet_keras.h5"

try:
    model = load_model(MODEL_PATH, safe_mode=False, compile=False)
    print("Loaded model with safe_mode=False (unsafe deserialization enabled).")
except Exception as e:
    print("Failed to load:", repr(e))
