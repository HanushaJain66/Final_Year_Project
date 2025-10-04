# FYP Backend (MVC)

Backend API using Express and Mongoose with MVC structure for managing students, including image and embeddings fields.

## Structure

- src/
  - config/ (database config)
  - controllers/ (route handlers)
  - models/ (Mongoose schemas)
  - routes/ (Express routers)
  - validators/ (Joi schemas + middleware)
  - middlewares/ (errors, etc.)
  - app.js (Express app)
  - server.js (entry)

## Quick start

1. Copy .env.example to .env and update values.
2. Install deps and run dev server.

### Install

```powershell
npm install
```

### Run (dev)

```powershell
npm run dev
```

### Environment

- PORT: default 4000
- MONGODB_URI: e.g. mongodb://localhost:27017/fyp_backend

## API

Base path: /api

- GET /health
- Students
  - GET /api/students?q=&page=&limit=
  - POST /api/students
  - GET /api/students/:id
  - PUT /api/students/:id
  - DELETE /api/students/:id

### Student payload

POST /api/students

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "admissionNumber": "ADM123",
  "semester": 5,
  "department": "CSE",
  "image": { "url": "https://..." },
  "embeddings": [0.12, -0.34, 0.56],
  "metadata": { "section": "A" }
}
```

Notes:
- If you want to upload raw image data from frontend, send base64 in image.data. For production, prefer object storage and store the URL.
- Embeddings are stored as an array of numbers.

## Scripts

- npm run dev: start with nodemon
- npm start: start server

## License

MIT