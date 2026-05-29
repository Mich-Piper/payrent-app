// server/models/User.ts
import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name:         string;
  email:        string;
  passwordHash: string;
  phone:        string;
  avatar?:      string;
  fcmToken?:    string;   // Firebase Cloud Messaging token for push notifications
  createdAt:    Date;
  comparePassword(plain: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name:         { type: String, required: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    phone:        { type: String, required: true },
    avatar:       { type: String },
    fcmToken:     { type: String },
  },
  { timestamps: true }
);

UserSchema.methods.comparePassword = function (plain: string) {
  return bcrypt.compare(plain, this.passwordHash);
};

UserSchema.pre('save', async function () {
  if (this.isModified('passwordHash')) {
    this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  }
});

export default mongoose.models.User ||
  mongoose.model<IUser>('User', UserSchema);
