import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    associationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Association', default: null, index: true },
    isPlatformScope: { type: Boolean, default: false },
    isSystem: { type: Boolean, default: false },
    permissions: [{ type: String, required: true, trim: true }],
  },
  { timestamps: true },
);

roleSchema.index({ name: 1, associationId: 1 }, { unique: true });

export default mongoose.model('Role', roleSchema);
