# -*- coding: utf-8 -*-
"""
Liveness Detection Module
Simple wrapper around Silent-Face-Anti-Spoofing-master/live_test.py logic
"""
import os
import sys
import cv2
import numpy as np
import time

# Get the project root and add Silent-Face-Anti-Spoofing-master paths
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(os.path.dirname(CURRENT_DIR))
SPOOF_DIR = os.path.join(PROJECT_ROOT, 'Silent-Face-Anti-Spoofing-master')

# Debug: Print paths
print(f"[DEBUG] CURRENT_DIR: {CURRENT_DIR}")
print(f"[DEBUG] PROJECT_ROOT: {PROJECT_ROOT}")
print(f"[DEBUG] SPOOF_DIR: {SPOOF_DIR}")
print(f"[DEBUG] SPOOF_DIR exists: {os.path.exists(SPOOF_DIR)}")

# Add both the src directory and Silent-Face-Anti-Spoofing-master to path
src_dir = os.path.join(SPOOF_DIR, 'src')
if SPOOF_DIR not in sys.path:
    sys.path.insert(0, SPOOF_DIR)
    print(f"[DEBUG] Added SPOOF_DIR to sys.path: {SPOOF_DIR}")
if src_dir not in sys.path:
    sys.path.insert(0, src_dir)
    print(f"[DEBUG] Added src directory to sys.path: {src_dir}")

# Save the current directory
original_dir = os.getcwd()

try:
    # Change to SPOOF_DIR so relative imports in the Silent-Face-Anti-Spoofing modules work
    os.chdir(SPOOF_DIR)
    print(f"[DEBUG] Changed working directory to: {SPOOF_DIR}")
    
    # Now import the modules
    from src.anti_spoof_predict import AntiSpoofPredict
    from src.generate_patches import CropImage
    from src.utility import parse_model_name
    
    # Change back to original directory
    os.chdir(original_dir)
    print(f"[DEBUG] Restored working directory to: {original_dir}")
except Exception as e:
    print(f"[ERROR] Import failed: {str(e)}")
    # Make sure we restore the directory even if imports fail
    os.chdir(original_dir)
    raise


class LivenessDetector:
    """
    Liveness detector using the same logic as live_test.py
    """
    
    def __init__(self, model_dir=None, device_id=0, threshold=0.5):
        """Initialize detector - same as live_test.py"""
        if model_dir is None:
            model_dir = os.path.join(SPOOF_DIR, 'resources', 'anti_spoof_models')
        
        self.model_dir = model_dir
        self.device_id = device_id
        self.threshold = threshold
        
        # Save current directory
        original_dir = os.getcwd()
        
        try:
            # Change to SPOOF_DIR so relative paths in anti_spoof_predict work
            os.chdir(SPOOF_DIR)
            print(f"[DEBUG] Working from directory: {os.getcwd()}")
            
            # Initialize exactly as in live_test.py
            self.model_test = AntiSpoofPredict(device_id)
            self.image_cropper = CropImage()
            
            print(f"[LivenessDetector] Initialized with model_dir: {model_dir}")
            print(f"[DEBUG] Model directory exists: {os.path.exists(model_dir)}")
        except Exception as e:
            print(f"[ERROR] Initialization failed: {str(e)}")
            raise
        finally:
            # Always restore original directory
            os.chdir(original_dir)
            print(f"[DEBUG] Restored directory to: {original_dir}")
    
    def preprocess_image(self, frame):
        """
        Resize frame to have 3:4 ratio - exact same logic as live_test.py
        """
        current_height, current_width = frame.shape[:2]
        target_width = int(current_height * 3/4)
        
        # Calculate scaling
        if target_width <= current_width:
            # Crop the width to achieve 3:4 ratio
            start_x = (current_width - target_width) // 2
            frame = frame[:, start_x:start_x+target_width]
        else:
            # Resize the image to achieve 3:4 ratio
            target_height = int(current_width * 4/3)
            start_y = (current_height - target_height) // 2
            if start_y > 0:
                frame = frame[start_y:start_y+target_height, :]
            else:
                frame = cv2.resize(frame, (current_width, int(current_width * 4/3)))
        
        return frame
    
    def detect_liveness(self, frame):
        """
        Detect liveness - same logic as live_test.py
        
        Returns:
            dict with detection results
        """
        try:
            # Preprocess (same as live_test.py)
            frame = self.preprocess_image(frame)
            
            # Get face bbox (same as live_test.py)
            image_bbox = self.model_test.get_bbox(frame)
            
            if image_bbox is None:
                return {
                    'is_real': False,
                    'score': 0.0,
                    'label': 'No Face',
                    'confidence': 0.0,
                    'bbox': None,
                    'message': 'No face detected in the image'
                }
            
            prediction = np.zeros((1, 3))
            test_speed = 0
            
            # Sum the prediction from single model's result (same as live_test.py)
            for model_name in os.listdir(self.model_dir):
                if not model_name.endswith('.pth'):
                    continue
                    
                h_input, w_input, model_type, scale = parse_model_name(model_name)
                param = {
                    "org_img": frame,
                    "bbox": image_bbox,
                    "scale": scale,
                    "out_w": w_input,
                    "out_h": h_input,
                    "crop": True,
                }
                if scale is None:
                    param["crop"] = False
                    
                img = self.image_cropper.crop(**param)
                start = time.time()
                prediction += self.model_test.predict(img, os.path.join(self.model_dir, model_name))
                test_speed += time.time() - start
            
            # Draw result of prediction (same as live_test.py)
            label = np.argmax(prediction)
            value = prediction[0][label] / 2
            
            # Determine if real based on label and threshold
            is_real = (label == 1 and value >= self.threshold)
            label_text = "Real Face" if label == 1 else "Fake Face"
            
            return {
                'is_real': bool(is_real),
                'score': float(value),
                'label': label_text,
                'confidence': float(value),
                'bbox': [int(x) for x in image_bbox],
                'message': f'{label_text} detected with score {value:.2f}',
                'processing_time': float(test_speed)
            }
            
        except Exception as e:
            return {
                'is_real': False,
                'score': 0.0,
                'label': 'Error',
                'confidence': 0.0,
                'bbox': None,
                'message': f'Error: {str(e)}'
            }


# Global instance
_detector_instance = None

def get_liveness_detector(model_dir=None, device_id=0, threshold=0.5):
    """Get singleton instance of LivenessDetector"""
    global _detector_instance
    if _detector_instance is None:
        _detector_instance = LivenessDetector(model_dir, device_id, threshold)
    return _detector_instance
