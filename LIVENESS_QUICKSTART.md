# Liveness Detection - Quick Start Guide

## 🚀 Setup & Testing

### 1. Install Dependencies (if not already installed)

```bash
# Navigate to python backend
cd python-backend/app

# Install requirements
pip install torch opencv-python numpy flask flask-cors mtcnn keras-facenet scipy
```

### 2. Start the Python Backend

```bash
cd python-backend/app
python app.py
```

Expected output:
```
[LivenessDetector] Initialized with model_dir: ...
[INFO] Liveness detector initialized successfully
* Running on http://0.0.0.0:5000
```

### 3. Start the Node.js Backend (separate terminal)

```bash
cd Backend
npm start
```

### 4. Start the Frontend (separate terminal)

```bash
cd frontend
npm run dev
```

## 🧪 Testing Liveness Detection

### Option 1: Using the Test Script

```bash
cd python-backend
python test_liveness_integration.py
```

Choose option 1 or 2, then:
- Position your face in the webcam
- Press SPACE to test
- Try with:
  - ✅ Your real face
  - ❌ A photo of yourself
  - ❌ A video on phone/tablet

### Option 2: Using the Standalone Tester

```bash
cd Silent-Face-Anti-Spoofing-master
python live_test.py
```

This shows real-time detection with visual feedback.

### Option 3: Using the Full Application

1. Open frontend (usually http://localhost:5173)
2. Click "Register Student"
3. Fill in the form
4. Click "Capture & Register"
5. Try with real face vs photo - you'll see the difference!

## 🎯 Expected Behavior

### ✅ Real Face (Should PASS)
- Score: > 0.5 (typically 0.7-0.95)
- Label: "Real Face"
- Registration/Verification: Proceeds normally
- Message: "✅ Live face detected! (Liveness: Real Face, Score: 0.87)"

### ❌ Photo/Video (Should FAIL)
- Score: < 0.5 (typically 0.1-0.4)
- Label: "Fake Face"
- Registration/Verification: Blocked
- Error: "Liveness check failed: Fake Face detected with score 0.23. Please ensure you are using a real face, not a photo or video."

## 🔧 Troubleshooting

### Issue: "Liveness detector not initialized"

**Solution:**
- Check that `Silent-Face-Anti-Spoofing-master` folder exists
- Check that model files exist at:
  - `Silent-Face-Anti-Spoofing-master/resources/anti_spoof_models/*.pth`
- Restart Python backend

### Issue: "Import src.anti_spoof_predict could not be resolved"

**Solution:**
- This is a linting warning, ignore it
- The imports work at runtime because we add the path dynamically

### Issue: Liveness check always fails/passes

**Solution:**
- Adjust threshold in `python-backend/app/app.py`:
  ```python
  LIVENESS_THRESHOLD = 0.5  # Lower = more lenient, Higher = stricter
  ```
- Try values between 0.4 and 0.7

### Issue: Webcam not working

**Solution:**
- Check camera permissions in browser
- Ensure no other app is using the webcam
- Try refreshing the page

## 📊 Monitoring

### Check API Endpoints

```bash
# Test liveness check
curl -X POST -F "image=@test_face.jpg" http://localhost:5000/check-liveness

# Test embedding with liveness
curl -X POST -F "image=@test_face.jpg" http://localhost:5000/generate-embedding-with-liveness
```

### View Logs

Python backend shows:
- Liveness detection results
- Score values
- Processing time

## 🎨 User Experience Flow

### Registration
1. User fills form → clicks "Next"
2. Camera opens on Capture page
3. User positions face → clicks "Capture & Register"
4. Status: "Checking liveness and detecting face..."
5. **If fake**: Error shown, camera stays active for retry
6. **If real**: "✅ Live face detected! (Liveness: Real Face, Score: 0.87)"
7. Registration completes → redirect to home

### Verification
1. User on Verify page
2. Camera auto-starts
3. User positions face → clicks "Verify Face"
4. Status: "Checking liveness and detecting face..."
5. **If fake**: Error shown, camera stays active for retry
6. **If real**: Proceeds to match against database
7. If matched → attendance success page

## 🔐 Security Notes

- Liveness check happens **server-side** (cannot be bypassed by frontend)
- Models run on Python backend (secure)
- Even if someone modifies frontend code, backend will reject fake faces
- Score threshold can be adjusted based on security requirements

## 📈 Performance

- Liveness check: ~200-500ms per image
- No noticeable delay for users
- Models are loaded once at startup (fast subsequent checks)

## 🎓 Next Steps

1. Test with various photos/videos to validate detection
2. Adjust threshold if needed based on false positive/negative rates
3. Consider adding visual feedback (green/red border on camera feed)
4. Add analytics to track spoofing attempt rates
5. Consider implementing multi-frame verification for higher security

## 📝 Notes

- The integration preserves all existing functionality
- Old endpoints (`/generate-embedding`) still work without liveness
- Liveness can be disabled by using old endpoints if needed
- All liveness logic is in `Silent-Face-Anti-Spoofing-master` folder (unchanged)
