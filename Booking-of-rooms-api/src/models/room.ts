import mongoose, { Schema, Document } from 'mongoose';

export interface IRoom extends Document {
  name: string;
  capacity: number;
  type: 'workspace' | 'conference';
}

const roomSchema = new Schema<IRoom>({
  name: {
    type: String,
    required: true,
  },

  capacity: {
    type: Number,
    required: true,
  },

  type: {
    type: String,
    enum: ['workspace', 'conference'],
    required: true,
  },
});

const room = mongoose.model<IRoom>('room', roomSchema);

export default room;
