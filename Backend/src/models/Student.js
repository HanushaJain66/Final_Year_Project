const mongoose = require('mongoose');

const ImageSchema = new mongoose.Schema(
  {
    url: { type: String },
    contentType: { type: String, default: 'image/jpeg' },
    // If storing raw data, but usually we store URL or path. Keeping buffer optional.
    data: { type: Buffer },
  },
  { _id: false }
);

const StudentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    admissionNumber: { type: String, required: true, unique: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 12 },
    department: { type: String, trim: true },
    image: { type: ImageSchema },
    // Embeddings: vector of numbers (e.g., facial embeddings)
    embeddings: { type: [Number], default: undefined },
    // Optional metadata
    metadata: { type: Map, of: String },
  },
  { timestamps: true }
);

StudentSchema.index({ name: 1 });
StudentSchema.index({ admissionNumber: 1 }, { unique: true });
StudentSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('Student', StudentSchema);
