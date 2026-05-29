// server/models/Property.ts
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IProperty extends Document {
  owner:        Types.ObjectId;
  title:        string;
  description:  string;
  address: {
    street: string;
    lga:    string;
    state:  string;
  };
  type:          'apartment' | 'duplex' | 'bungalow' | 'commercial' | 'land';
  bedrooms:      number;
  bathrooms:     number;
  price:         number;   // annual rent in kobo
  images:        string[]; // Cloudinary URLs
  isAvailable:   boolean;
  currentTenant?: Types.ObjectId;
  leaseExpiry?:  Date;
  createdAt:     Date;
}

const PropertySchema = new Schema<IProperty>(
  {
    owner:       { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title:       { type: String, required: true, trim: true },
    description: { type: String },
    address: {
      street: { type: String, required: true },
      lga:    { type: String, required: true },
      state:  { type: String, required: true },
    },
    type: {
      type: String,
      enum: ['apartment','duplex','bungalow','commercial','land'],
      required: true,
    },
    bedrooms:       { type: Number, default: 0 },
    bathrooms:      { type: Number, default: 0 },
    price:          { type: Number, required: true },   // kobo
    images:         [{ type: String }],
    isAvailable:    { type: Boolean, default: true, index: true },
    currentTenant:  { type: Schema.Types.ObjectId, ref: 'User' },
    leaseExpiry:    { type: Date },
  },
  { timestamps: true }
);

// Virtual: annual rent in naira
PropertySchema.virtual('priceNaira').get(function () {
  return this.price / 100;
});

// Compound index for search/filter queries
PropertySchema.index({ owner: 1, isAvailable: 1 });
PropertySchema.index({ 'address.state': 1, type: 1, price: 1 });

export default mongoose.models.Property ||
  mongoose.model<IProperty>('Property', PropertySchema);
