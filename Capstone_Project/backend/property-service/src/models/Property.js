const mongoose = require('mongoose');

const nearbyPlaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    distance: { type: String, default: '' },
  },
  { _id: false }
);

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    caption: { type: String, default: '' },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: true }
);

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, maxlength: 4000 },
    listingType: { type: String, enum: ['buy', 'rent'], required: true, index: true },
    propertyType: {
      type: String,
      enum: ['Apartment', 'Villa', 'Independent House', 'Plot'],
      required: true,
      index: true,
    },
    status: { type: String, enum: ['Available', 'Sold', 'Rented'], default: 'Available', index: true },
    price: { type: Number, required: true, min: 0, index: true },
    securityDeposit: { type: Number, default: 0, min: 0 },
    maintenanceCharge: { type: Number, default: 0, min: 0 },
    bhk: { type: Number, required: true, min: 0, index: true },
    bedrooms: { type: Number, required: true, min: 0, index: true },
    bathrooms: { type: Number, required: true, min: 0, index: true },
    areaSqFt: { type: Number, required: true, min: 1 },
    furnishing: {
      type: String,
      enum: ['Furnished', 'Semi-Furnished', 'Unfurnished'],
      default: 'Semi-Furnished',
    },
    floor: { type: String, default: '' },
    totalFloors: { type: Number, default: 1 },
    facing: { type: String, default: 'East' },
    ageOfProperty: { type: String, default: '0-1 years' },
    parking: { type: String, default: '1 Covered' },
    amenities: [{ type: String, trim: true }],
    images: [imageSchema],
    location: {
      address: { type: String, required: true, trim: true },
      locality: { type: String, required: true, trim: true, index: true },
      city: { type: String, required: true, trim: true, index: true },
      state: { type: String, default: 'Andhra Pradesh', trim: true },
      pincode: { type: String, required: true, trim: true },
      coordinates: {
        lat: { type: Number, default: 16.5062 },
        lng: { type: Number, default: 80.648 },
      },
    },
    nearbyPlaces: {
      schools: [nearbyPlaceSchema],
      hospitals: [nearbyPlaceSchema],
      transport: [nearbyPlaceSchema],
    },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    agentSnapshot: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      agencyName: { type: String, default: '' },
    },
    viewsCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'properties' }
);

propertySchema.index({ title: 'text', description: 'text', 'location.city': 'text', 'location.locality': 'text', 'location.address': 'text' });
propertySchema.index({ listingType: 1, status: 1, price: 1 });
propertySchema.index({ 'location.city': 1, 'location.locality': 1, bhk: 1, propertyType: 1 });

module.exports = mongoose.model('Property', propertySchema);
