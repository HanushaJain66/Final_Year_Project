# -*- coding: utf-8 -*-
import os
import cv2
import numpy as np
import argparse
import warnings
import time

from src.anti_spoof_predict import AntiSpoofPredict
from src.generate_patches import CropImage
from src.utility import parse_model_name
warnings.filterwarnings('ignore')

def check_image(image):
    height, width, channel = image.shape
    if width/height != 3/4:
        print("Image is not appropriate!!!\nHeight/Width should be 4/3.")
        return False
    else:
        return True

def test_webcam(model_dir, device_id):
    model_test = AntiSpoofPredict(device_id)
    image_cropper = CropImage()
    
    # Initialize the webcam
    cap = cv2.VideoCapture(0)
    
    # Set a standard resolution
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    print("[INFO] Starting webcam feed. Press 'q' to quit...")

    while True:
        # Read frame from webcam
        ret, frame = cap.read()
        if not ret:
            print("Error capturing frame")
            break

        # Resize frame to have 3:4 ratio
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

        # Get face bbox
        image_bbox = model_test.get_bbox(frame)
        
        # If no face detected, continue to next frame
        if image_bbox is None:
            cv2.imshow('Liveness Detection', frame)
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
            continue

        prediction = np.zeros((1, 3))
        test_speed = 0

        # Sum the prediction from single model's result
        for model_name in os.listdir(model_dir):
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
            img = image_cropper.crop(**param)
            start = time.time()
            prediction += model_test.predict(img, os.path.join(model_dir, model_name))
            test_speed += time.time()-start

        # Draw result of prediction
        label = np.argmax(prediction)
        value = prediction[0][label]/2
        if label == 1:
            result_text = "Real Face Score: {:.2f}".format(value)
            color = (0, 255, 0)  # Green for real face
        else:
            result_text = "Fake Face Score: {:.2f}".format(value)
            color = (0, 0, 255)  # Red for fake face
            
        fps_text = "FPS: {:.2f}".format(1/test_speed)

        # Draw bbox and results
        cv2.rectangle(
            frame,
            (image_bbox[0], image_bbox[1]),
            (image_bbox[0] + image_bbox[2], image_bbox[1] + image_bbox[3]),
            color, 2)
        
        # Put prediction score
        cv2.putText(
            frame,
            result_text,
            (image_bbox[0], image_bbox[1] - 5),
            cv2.FONT_HERSHEY_COMPLEX, 0.5*frame.shape[0]/1024, color)
            
        # Put FPS
        cv2.putText(
            frame,
            fps_text,
            (10, 30),
            cv2.FONT_HERSHEY_COMPLEX, 0.5*frame.shape[0]/1024, (255, 255, 255))

        # Show the frame
        cv2.imshow('Liveness Detection', frame)

        # Break loop on 'q' press
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    # Release resources
    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    desc = "test"
    parser = argparse.ArgumentParser(description=desc)
    parser.add_argument(
        "--device_id",
        type=int,
        default=0,
        help="which gpu id, [0/1/2/3]")
    parser.add_argument(
        "--model_dir",
        type=str,
        default="./resources/anti_spoof_models",
        help="model_lib used to test")
    
    args = parser.parse_args()
    test_webcam(args.model_dir, args.device_id)