# app_facenet_wrapper.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import cv2
import base64
from mtcnn import MTCNN
from keras_facenet import FaceNet
from scipy.spatial.distance import cosine
from liveness_detector import get_liveness_detector

app = Flask(__name__)
CORS(app)

# Constants for face verification
SIMILARITY_THRESHOLD = 0.6  # Adjust this value based on testing (0.7-0.8 typically works well)
LIVENESS_THRESHOLD = 0.5  # Threshold for liveness detection (0.0-1.0)

# Init MTCNN and FaceNet wrapper
detector = MTCNN()
embedder = FaceNet()  # downloads/loads a compatible model internally

# Initialize liveness detector (singleton)
try:
    liveness_detector = get_liveness_detector(threshold=LIVENESS_THRESHOLD)
    print("[INFO] Liveness detector initialized successfully")
except Exception as e:
    print(f"[WARNING] Failed to initialize liveness detector: {e}")
    liveness_detector = None

def extract_face(image):
    faces = detector.detect_faces(image)
    if not faces:
        raise ValueError("No face detected")
    x, y, w, h = faces[0]['box']
    face = image[y:y+h, x:x+w]
    return face

def preprocess_face_for_wrapper(face):
    # face: BGR numpy array from cv2 (H,W,3)
    # convert to RGB and resize to 160x160 expected by FaceNet wrapper
    if face.shape[2] == 3:
        face = cv2.cvtColor(face, cv2.COLOR_BGR2RGB)
    face = cv2.resize(face, (160,160))
    # wrapper expects uint8 images (0-255); ensure dtype
    if face.dtype != np.uint8:
        face = np.clip(face, 0, 255).astype(np.uint8)
    return face

def generate_embedding(image_bgr):
    face = extract_face(image_bgr)
    face_rgb = preprocess_face_for_wrapper(face)
    # embeddings expects list of images
    emb = embedder.embeddings([face_rgb])[0]
    return emb

@app.route('/generate-embedding', methods=['POST'])
def create_embedding():
    try:
        file = request.files['image']
        nparr = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        emb = generate_embedding(image)
        return jsonify({'success': True, 'embedding': emb.tolist()})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/verify-face', methods=['POST'])
def verify_face():
    try:
        # Get the image to verify
        file = request.files['image']
        stored_embedding = request.form.get('stored_embedding')
        
        if not stored_embedding:
            return jsonify({
                'success': False,
                'error': 'No stored embedding provided'
            }), 400
            
        # Convert stored embedding from string to numpy array
        stored_embedding = np.array(eval(stored_embedding))
        
        # Read the image
        nparr = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # First check liveness
        if liveness_detector is not None:
            liveness_result = liveness_detector.detect_liveness(image)
            
            if not liveness_result['is_real']:
                return jsonify({
                    'success': False,
                    'error': 'Liveness check failed - Please use a real face',
                    'liveness': liveness_result
                }), 400
        else:
            liveness_result = None
            print("[WARNING] Liveness detector not available, skipping check")
        
        # If liveness check passed, proceed with face verification
        new_embedding = generate_embedding(image)
        
        # Calculate similarity (1 - cosine distance)
        similarity = 1 - cosine(stored_embedding, new_embedding)
        
        # Compare with threshold
        is_match = similarity >= SIMILARITY_THRESHOLD
        
        response = {
            'success': True,
            'match': bool(is_match),
            'similarity': float(similarity),
            'threshold': SIMILARITY_THRESHOLD,
            'new_embedding': new_embedding.tolist()
        }
        
        if liveness_result:
            response['liveness'] = liveness_result
            
        return jsonify(response)
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400

@app.route('/verify-face-embeddings', methods=['POST'])
def verify_face_embeddings():
    try:
        data = request.json
        if not data or 'embedding1' not in data or 'embedding2' not in data or 'image' not in data:
            return jsonify({
                'success': False,
                'error': 'Both embeddings and current image are required'
            }), 400
            
        # First check liveness with current image
        if liveness_detector is not None:
            # Decode base64 image
            image_data = data['image']
            nparr = np.frombuffer(base64.b64decode(image_data), np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            liveness_result = liveness_detector.detect_liveness(image)
            
            if not liveness_result['is_real']:
                return jsonify({
                    'success': False,
                    'error': 'Liveness check failed - Please use a real face',
                    'liveness': liveness_result
                }), 400
        else:
            liveness_result = None
            print("[WARNING] Liveness detector not available, skipping check")
            
        # Convert embeddings to numpy arrays
        embedding1 = np.array(data['embedding1'])
        embedding2 = np.array(data['embedding2'])
        
        # Calculate similarity (1 - cosine distance)
        similarity = 1 - cosine(embedding1, embedding2)
        
        # Compare with threshold
        is_match = similarity >= SIMILARITY_THRESHOLD
        
        response = {
            'success': True,
            'match': bool(is_match),
            'similarity': float(similarity),
            'threshold': SIMILARITY_THRESHOLD
        }
        
        if liveness_result:
            response['liveness'] = liveness_result
            
        return jsonify(response)
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400

@app.route('/check-liveness', methods=['POST'])
def check_liveness():
    """Check if the face in the image is real (live) or fake (spoofed)"""
    try:
        if liveness_detector is None:
            return jsonify({
                'success': False,
                'error': 'Liveness detector not initialized'
            }), 500
        
        # Get the image file
        file = request.files.get('image')
        if not file:
            return jsonify({
                'success': False,
                'error': 'No image provided'
            }), 400
        
        # Read image
        nparr = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({
                'success': False,
                'error': 'Failed to decode image'
            }), 400
        
        # Perform liveness detection
        result = liveness_detector.detect_liveness(image)
        
        return jsonify({
            'success': True,
            'is_real': result['is_real'],
            'score': result['score'],
            'label': result['label'],
            'confidence': result['confidence'],
            'message': result['message'],
            'threshold': LIVENESS_THRESHOLD
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400

@app.route('/generate-embedding-with-liveness', methods=['POST'])
def create_embedding_with_liveness():
    """Generate embedding only if face is real (live)"""
    try:
        file = request.files['image']
        nparr = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # First check liveness
        if liveness_detector is not None:
            liveness_result = liveness_detector.detect_liveness(image)
            
            if not liveness_result['is_real']:
                return jsonify({
                    'success': False,
                    'error': 'Liveness check failed',
                    'liveness': liveness_result
                }), 400
        else:
            liveness_result = None
            print("[WARNING] Liveness detector not available, skipping check")
        
        # If liveness passed, generate embedding
        emb = generate_embedding(image)
        
        response = {
            'success': True,
            'embedding': emb.tolist()
        }
        
        if liveness_result:
            response['liveness'] = liveness_result
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
