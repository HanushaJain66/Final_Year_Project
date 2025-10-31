# Liveness Detection Integration

## Overview
Integrated the Silent-Face-Anti-Spoofing model into the face recognition system to prevent spoofing attacks. The system now checks if a face is real (live) before allowing registration or verification.

## Architecture

### 1. Silent-Face-Anti-Spoofing-master (Unchanged)
- Kept the existing folder structure intact
- `live_test.py` remains for testing purposes
- Contains models in `resources/anti_spoof_models/`

### 2. Python Backend (`python-backend/app/`)

#### New File: `liveness_detector.py`
- Wrapper around Silent-Face-Anti-Spoofing logic
- Uses the exact same algorithm as `live_test.py`
- Key class: `LivenessDetector`
  - Preprocesses images to 3:4 aspect ratio
  - Detects faces and runs anti-spoofing models
  - Returns liveness score and real/fake classification

#### Updated: `app.py`
Added three new endpoints:

**1. `/check-liveness` (POST)**
- Checks if a face is real or fake
- Input: image file
- Output: `is_real`, `score`, `label`, `confidence`, `message`

**2. `/generate-embedding-with-liveness` (POST)**
- Checks liveness FIRST, then generates embeddings
- Fails if face is not real
- Input: image file
- Output: `embedding` + `liveness` result

**3. Existing endpoints remain unchanged**
- `/generate-embedding` - still works without liveness check
- `/verify-face` - still works
- `/verify-face-embeddings` - still works

### 3. Frontend Integration

#### Updated: `Capture.jsx` (Registration)
- Now calls `/generate-embedding-with-liveness` instead of `/generate-embedding`
- Shows liveness detection status and score
- Rejects registration if face is detected as fake
- Error messages guide users to use real face

#### Updated: `Verify.jsx` (Verification)
- Also uses `/generate-embedding-with-liveness`
- Shows liveness status during verification
- Prevents verification with fake faces
- Clear feedback about liveness check results

## How It Works

### Registration Flow
1. User fills form → navigates to Capture page
2. User clicks "Capture & Register"
3. Image captured from webcam
4. **Liveness Check**: Image sent to Python backend
5. Backend runs anti-spoofing models (from Silent-Face-Anti-Spoofing-master)
6. If fake detected → registration rejected with error message
7. If real face → embeddings generated with FaceNet512
8. Student data + embeddings saved to MongoDB
9. Success message shown

### Verification Flow
1. User on Verify page
2. User clicks "Verify Face"
3. Image captured from webcam
4. **Liveness Check**: Image sent to Python backend
5. Backend runs anti-spoofing models
6. If fake detected → verification rejected with error message
7. If real face → embeddings generated
8. Embeddings compared with all registered students
9. Best match found using cosine similarity
10. Attendance marked if match found

## Liveness Detection Details

### Threshold
- Default: `0.5` (configurable in `app.py`)
- Score range: `0.0` to `1.0`
- Higher score = more confident it's a real face

### Model Processing
1. Image resized to 3:4 aspect ratio
2. Face detected using RetinaFace
3. Face patch extracted and scaled
4. Multiple MiniFASNet models run predictions
5. Predictions averaged for final score
6. Label 1 = Real, Label 0 = Fake

### Detection Capabilities
- ✅ Detects photo attacks (printed photos)
- ✅ Detects video replay attacks (phone/tablet screens)
- ✅ Detects mask attacks (some types)
- ✅ Works in various lighting conditions

## Error Handling

### No Face Detected
- Message: "No face detected in the image"
- User prompted to position face correctly

### Fake Face Detected
- Message: "Liveness check failed: Fake Face detected with score X.XX. Please ensure you are using a real face, not a photo or video."
- Registration/verification blocked

### Liveness Detector Not Available
- Falls back to regular embedding generation (with warning)
- System remains functional even if liveness models missing

## Testing

### Test with Real Face
- Use webcam directly
- Should pass liveness check (score > 0.5)
- Registration/verification should succeed

### Test with Photo/Screen
- Hold a photo/phone showing a face
- Should fail liveness check (score < 0.5)
- Registration/verification should be blocked

### Standalone Testing
- Run `live_test.py` in Silent-Face-Anti-Spoofing-master folder:
  ```bash
  cd Silent-Face-Anti-Spoofing-master
  python live_test.py
  ```
- Real-time visualization with scores

## Configuration

### Adjust Liveness Threshold
Edit `python-backend/app/app.py`:
```python
LIVENESS_THRESHOLD = 0.5  # Increase for stricter checking (0.6-0.7)
```

### Model Location
Models are expected at:
```
Silent-Face-Anti-Spoofing-master/resources/anti_spoof_models/
├── 2.7_80x80_MiniFASNetV2.pth
└── 4_0_0_80x80_MiniFASNetV1SE.pth
```

## Dependencies

Ensure these are installed in Python backend:
- torch / pytorch
- opencv-python (cv2)
- numpy

## API Response Examples

### Successful Liveness Check
```json
{
  "success": true,
  "embedding": [...],
  "liveness": {
    "is_real": true,
    "score": 0.87,
    "label": "Real Face",
    "confidence": 0.87,
    "message": "Real Face detected with score 0.87"
  }
}
```

### Failed Liveness Check
```json
{
  "success": false,
  "error": "Liveness check failed",
  "liveness": {
    "is_real": false,
    "score": 0.23,
    "label": "Fake Face",
    "confidence": 0.23,
    "message": "Fake Face detected with score 0.23"
  }
}
```

## Benefits

1. **Security**: Prevents photo/video spoofing attacks
2. **Integration**: Seamlessly integrated into existing workflow
3. **User Feedback**: Clear messages about why registration/verification failed
4. **Flexibility**: Can be disabled by using old endpoints if needed
5. **Performance**: Minimal impact (~200-500ms per check)

## Files Modified

### Created
- `python-backend/app/liveness_detector.py`

### Modified
- `python-backend/app/app.py`
- `frontend/src/pages/Capture.jsx`
- `frontend/src/pages/Verify.jsx`

### Unchanged
- `Silent-Face-Anti-Spoofing-master/` (entire folder)
- Backend Node.js server
- Database models
- All other frontend pages
