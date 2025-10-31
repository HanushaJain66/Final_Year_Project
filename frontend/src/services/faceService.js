const PYTHON_API_URL = 'http://localhost:5000';
const NODE_API_URL = 'http://localhost:4000/api';

export const faceService = {
  async markAttendance(studentId) {
    const response = await fetch(`${NODE_API_URL}/students/${studentId}/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to mark attendance');
    }
    
    return response.json();
  },
  async generateEmbedding(imageBlob) {
    const formData = new FormData();
    formData.append('image', imageBlob);
    
    const response = await fetch(`${PYTHON_API_URL}/generate-embedding`, {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error('Failed to generate face embedding');
    }
    
    return response.json();
  },
  
  async verifyFaceWithStoredEmbedding(imageBlob, storedEmbedding) {
    const formData = new FormData();
    formData.append('image', imageBlob);
    formData.append('stored_embedding', JSON.stringify(storedEmbedding));
    
    const response = await fetch(`${PYTHON_API_URL}/verify-face`, {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error('Face verification failed');
    }
    
    return response.json();
  },
  
  async verifyFaceEmbeddings(embedding1, embedding2) {
    const response = await fetch(`${PYTHON_API_URL}/verify-face-embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        embedding1,
        embedding2
      })
    });
    
    if (!response.ok) {
      throw new Error('Face verification failed');
    }
    
    return response.json();
  },

  async registerStudent(studentData, imageBlob) {
    // First generate face embedding
    const embeddingResult = await this.generateEmbedding(imageBlob);
    
    if (!embeddingResult.success) {
      throw new Error(embeddingResult.error || 'Failed to generate face embedding');
    }

    // Prepare payload for Node.js backend
    const payload = {
      ...studentData,
      embeddings: embeddingResult.embedding
    };

    // Send to Node.js backend
    const response = await fetch(`${NODE_API_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Registration failed');
    }

    return response.json();
  }
};