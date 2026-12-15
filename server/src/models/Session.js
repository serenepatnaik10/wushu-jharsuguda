import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    associationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Association', default: null },
    ipAddress: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    lastActivityAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

export default mongoose.model('Session', sessionSchema);
