import mongoose, { Schema, models, Model } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password?: string;
  passwordCheck?: string;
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
  passwordCheck: {
    type: String,
  },
});

const User: Model<IUser> = models.User || mongoose.model<IUser>('User', UserSchema);

export default User;