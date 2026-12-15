import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    associationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Association', default: null, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    userName: { type: String, default: 'anonymous' },
    roleName: { type: String, default: 'Visitor' },
    action: { type: String, required: true, index: true },
    resourceType: { type: String, required: true, index: true },
    resourceId: { type: String, default: '' },
    ipAddress: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    result: { type: String, enum: ['success', 'failure'], default: 'success' },
    before: { type: mongoose.Schema.Types.Mixed, default: undefined },
    after: { type: mongoose.Schema.Types.Mixed, default: undefined },
    note: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

auditLogSchema.index({ createdAt: -1 });

// Enforce append-only semantics at the schema level.
auditLogSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate', 'deleteOne', 'deleteMany', 'findOneAndDelete'], function () {
  throw new Error('Audit logs are append-only and cannot be modified or deleted.');
});

export default mongoose.model('AuditLog', auditLogSchema);
