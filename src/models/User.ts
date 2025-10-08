// src/models/User.ts
import mongoose, { Schema, models, Model } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password?: string;
  passwordCheck?: string; // NEW: Field to store the encrypted check phrase
}

const UserSchema: Schema = new Schema({
  email: {
    type: String,
    required: [true, 'Please provide an email.'],
    unique: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide a password.'],
  },
  // Add the new field to the schema
  passwordCheck: {
    type: String,
  },
});

const User: Model<IUser> = models.User || mongoose.model<IUser>('User', UserSchema);

export default User;