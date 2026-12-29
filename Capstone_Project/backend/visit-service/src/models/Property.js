const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: String,
    listingType: String,
    propertyType: String,
    price: Number,
    status: String,
    images: [{ url: String, isPrimary: Boolean }],
    location: { city: String, locality: String, address: String },
    agentSnapshot: { name: String, email: String, phone: String, agencyName: String },
  },
  { collection: 'properties', strict: false }
);

module.exports = mongoose.models.Property || mongoose.model('Property', propertySchema);
