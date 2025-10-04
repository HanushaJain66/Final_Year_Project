Frontend (React + Vite) for student registration and face embeddings

Quick start

1. Install dependencies

   npm install

2. Copy face-api models

   The face-api.js models must be available at `frontend/public/models` or served from `/models`.
   Download the models (tiny_face_detector, face_landmark_68, face_recognition) and place them in `frontend/public/models`.

3. Run dev server

   npm run dev

Notes
- The frontend posts registration requests to `http://localhost:4000/api/students` (matches your backend server.js default port).
- Registration payload includes `image.url` (base64 data URL) and `embeddings` (array of numbers) which match the backend `Student` schema.
