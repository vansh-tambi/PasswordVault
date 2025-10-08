// src/models/VaultItem.ts
import mongoose, { Schema, models, Model } from 'mongoose';

export interface IVaultItem extends Document {
  userId: Schema.Types.ObjectId;
  title: string;
  username: string;
  encryptedPassword?: string;
  url?: string;
  notes?: string;
}

const VaultItemSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Please provide a title.'],
  },
  username: {
    type: String,
    required: [true, 'Please provide a username or email.'],
  },
  encryptedPassword: {
    type: String,
    required: [true, 'Password is required.'],
  },
  url: {
    type: String,
  },
  notes: {
    type: String,
  },
}, {
  timestamps: true, // Automatically adds createdAt and updatedAt fields
});

const VaultItem: Model<IVaultItem> = models.VaultItem || mongoose.model<IVaultItem>('VaultItem', VaultItemSchema);

export default VaultItem;