const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    phone: { type: String, default: '' },
    role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer', index: true },
    avatar: { type: String, default: '' },
    bio: { type: String, default: '' },
    agencyName: { type: String, default: '' },
    licenseNumber: { type: String, default: '' },
    experienceYears: { type: Number, default: 0 },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      pincode: { type: String, default: '' },
    },
    isActive: { type: Boolean, default: true },
    savedProperties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
    lastLogin: { type: Date },
  },
  { timestamps: true, collection: 'users' }
);

module.exports = mongoose.model('User', userSchema);
