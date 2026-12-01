import mongoose, { Schema, Document } from 'mongoose';

export interface IBooking extends Document {
  roomId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  startTime: Date;
  endTime: Date;
}

const bookingSchema = new Schema<IBooking>({
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'room',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  startTime: {
    type: Date,
    required: true,
  },
  endTime: {
    type: Date,
    required: true,
  },
});

const Booking = mongoose.model<IBooking>('Booking', bookingSchema);

export default Booking;
