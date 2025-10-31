# Test script for liveness detection integration
import requests
import cv2
import sys

def test_liveness_api():
    """Test the liveness detection API"""
    print("=" * 60)
    print("Testing Liveness Detection API")
    print("=" * 60)
    
    # Start webcam
    print("\n[1] Starting webcam...")
    cap = cv2.VideoCapture(0)
    
    if not cap.isOpened():
        print("❌ Error: Could not open webcam")
        return
    
    print("✅ Webcam opened successfully")
    print("\n[2] Position your face in the frame and press SPACE to capture")
    print("    Press 'q' to quit\n")
    
    while True:
        ret, frame = cap.read()
        if not ret:
            print("❌ Error reading frame")
            break
        
        # Display frame
        cv2.putText(frame, "Press SPACE to capture, Q to quit", 
                   (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
        cv2.imshow('Liveness Test', frame)
        
        key = cv2.waitKey(1) & 0xFF
        
        if key == ord('q'):
            print("\n⚠️  Test cancelled by user")
            break
        elif key == ord(' '):
            print("\n[3] Capturing image...")
            
            # Encode image as JPEG
            ret, buffer = cv2.imencode('.jpg', frame)
            if not ret:
                print("❌ Error encoding image")
                continue
            
            print("[4] Sending to liveness API...")
            
            # Send to API
            files = {'image': ('test.jpg', buffer.tobytes(), 'image/jpeg')}
            
            try:
                response = requests.post('http://localhost:5000/check-liveness', files=files)
                result = response.json()
                
                print("\n" + "=" * 60)
                print("LIVENESS DETECTION RESULT")
                print("=" * 60)
                
                if result.get('success'):
                    print(f"✅ Success: {result['success']}")
                    print(f"🎭 Is Real: {result['is_real']}")
                    print(f"📊 Score: {result['score']:.3f}")
                    print(f"🏷️  Label: {result['label']}")
                    print(f"💯 Confidence: {result['confidence']:.3f}")
                    print(f"📝 Message: {result['message']}")
                    print(f"⚙️  Threshold: {result['threshold']}")
                    
                    if result['is_real']:
                        print("\n✅ PASSED: This is a REAL FACE!")
                    else:
                        print("\n❌ FAILED: This is a FAKE FACE!")
                else:
                    print(f"❌ Error: {result.get('error', 'Unknown error')}")
                
                print("=" * 60)
                
            except requests.exceptions.ConnectionError:
                print("\n❌ Error: Could not connect to API at http://localhost:5000")
                print("   Make sure the Python backend is running:")
                print("   cd python-backend/app && python app.py")
            except Exception as e:
                print(f"\n❌ Error: {e}")
            
            print("\n[5] Press SPACE for another test, or Q to quit\n")
    
    cap.release()
    cv2.destroyAllWindows()
    print("\n✅ Test completed")

def test_embedding_with_liveness():
    """Test the combined embedding + liveness API"""
    print("\n" + "=" * 60)
    print("Testing Embedding Generation with Liveness Check")
    print("=" * 60)
    
    # Start webcam
    print("\n[1] Starting webcam...")
    cap = cv2.VideoCapture(0)
    
    if not cap.isOpened():
        print("❌ Error: Could not open webcam")
        return
    
    print("✅ Webcam opened successfully")
    print("\n[2] Position your face in the frame and press SPACE to capture")
    print("    Press 'q' to quit\n")
    
    while True:
        ret, frame = cap.read()
        if not ret:
            print("❌ Error reading frame")
            break
        
        # Display frame
        cv2.putText(frame, "Press SPACE to test, Q to quit", 
                   (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
        cv2.imshow('Embedding + Liveness Test', frame)
        
        key = cv2.waitKey(1) & 0xFF
        
        if key == ord('q'):
            print("\n⚠️  Test cancelled by user")
            break
        elif key == ord(' '):
            print("\n[3] Capturing image...")
            
            # Encode image as JPEG
            ret, buffer = cv2.imencode('.jpg', frame)
            if not ret:
                print("❌ Error encoding image")
                continue
            
            print("[4] Sending to embedding + liveness API...")
            
            # Send to API
            files = {'image': ('test.jpg', buffer.tobytes(), 'image/jpeg')}
            
            try:
                response = requests.post('http://localhost:5000/generate-embedding-with-liveness', files=files)
                result = response.json()
                
                print("\n" + "=" * 60)
                print("EMBEDDING + LIVENESS RESULT")
                print("=" * 60)
                
                if result.get('success'):
                    print(f"✅ Success: {result['success']}")
                    
                    if 'liveness' in result:
                        liveness = result['liveness']
                        print(f"\n🔍 Liveness Check:")
                        print(f"   Is Real: {liveness['is_real']}")
                        print(f"   Score: {liveness['score']:.3f}")
                        print(f"   Label: {liveness['label']}")
                    
                    if 'embedding' in result:
                        emb_len = len(result['embedding'])
                        print(f"\n📦 Embedding Generated: {emb_len} dimensions")
                        print(f"   First 5 values: {result['embedding'][:5]}")
                        print("\n✅ READY FOR REGISTRATION/VERIFICATION!")
                else:
                    print(f"❌ Error: {result.get('error', 'Unknown error')}")
                    if 'liveness' in result:
                        liveness = result['liveness']
                        print(f"\n🔍 Liveness Check Result:")
                        print(f"   Is Real: {liveness['is_real']}")
                        print(f"   Score: {liveness['score']:.3f}")
                        print(f"   Message: {liveness['message']}")
                        print("\n❌ LIVENESS CHECK FAILED - Cannot proceed with registration/verification")
                
                print("=" * 60)
                
            except requests.exceptions.ConnectionError:
                print("\n❌ Error: Could not connect to API at http://localhost:5000")
                print("   Make sure the Python backend is running:")
                print("   cd python-backend/app && python app.py")
            except Exception as e:
                print(f"\n❌ Error: {e}")
            
            print("\n[5] Press SPACE for another test, or Q to quit\n")
    
    cap.release()
    cv2.destroyAllWindows()
    print("\n✅ Test completed")

if __name__ == "__main__":
    print("""
╔══════════════════════════════════════════════════════════╗
║        LIVENESS DETECTION INTEGRATION TEST               ║
╚══════════════════════════════════════════════════════════╝

Choose a test:
1. Test Liveness Detection Only
2. Test Embedding Generation with Liveness Check
3. Exit

""")
    
    choice = input("Enter your choice (1-3): ").strip()
    
    if choice == '1':
        test_liveness_api()
    elif choice == '2':
        test_embedding_with_liveness()
    elif choice == '3':
        print("Exiting...")
        sys.exit(0)
    else:
        print("Invalid choice. Exiting...")
        sys.exit(1)
