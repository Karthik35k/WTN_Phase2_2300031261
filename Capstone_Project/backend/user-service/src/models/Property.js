const mongoose = require('mongoose');

// Lightweight schema registration for populate('savedProperties')
const propertySchema = new mongoose.Schema(
  {
    title: String,
    listingType: String,
    propertyType: String,
    price: Number,
    bhk: Number,
    bedrooms: Number,
    bathrooms: Number,
    areaSqFt: Number,
    status: String,
    images: [{ url: String, publicId: String, caption: String, isPrimary: Boolean }],
    location: { address: String, locality: String, city: String, state: String, pincode: String },
  },
  { collection: 'properties', strict: false }
);

module.exports = mongoose.models.Property || mongoose.model('Property', propertySchema);
