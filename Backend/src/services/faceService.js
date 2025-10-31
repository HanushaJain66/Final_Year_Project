const axios = require('axios');

const PYTHON_SERVICE_URL = 'http://localhost:5000';

const faceService = {
  async generateEmbedding(imageBuffer) {
    const formData = new FormData();
    formData.append('image', imageBuffer);
    
    const response = await axios.post(`${PYTHON_SERVICE_URL}/generate-embedding`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data;
  },
  
  async verifyFace(embedding1, embedding2) {
    const response = await axios.post(`${PYTHON_SERVICE_URL}/verify-face`, {
      embedding1,
      embedding2
    });
    
    return response.data;
  }
};

module.exports = faceService;