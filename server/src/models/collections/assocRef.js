import mongoose from 'mongoose';

export const assocRef = {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Association',
  required: true,
  index: true,
};
