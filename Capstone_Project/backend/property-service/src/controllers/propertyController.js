const axios = require('axios');
const Property = require('../models/Property');
const config = require('../config/env');
const { uploadImageFile, deleteImageFile } = require('../config/cloudinary');

const parseJsonField = (val, fallback) => {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

const fetchAgentSnapshot = async (agentId) => {
  try {
    const r = await axios.get(`${config.USER_SERVICE_URL}/api/users/internal/${agentId}`, {
      headers: { 'x-internal-key': config.INTERNAL_SERVICE_KEY },
      timeout: 4000,
    });
    const u = r.data.data;
    return { name: u.name || '', email: u.email || '', phone: u.phone || '', agencyName: u.agencyName || '' };
  } catch {
    return null;
  }
};

exports.createProperty = async (req, res, next) => {
  try {
    const body = req.body;
    const location = parseJsonField(body.location, {
      address: body.address || '',
      locality: body.locality || '',
      city: body.city || '',
      state: body.state || 'Andhra Pradesh',
      pincode: body.pincode || '',
      coordinates: {
        lat: Number(body.lat || 16.5062),
        lng: Number(body.lng || 80.648),
      },
    });
    const nearbyPlaces = parseJsonField(body.nearbyPlaces, { schools: [], hospitals: [], transport: [] });
    let amenities = parseJsonField(body.amenities, []);
    if (typeof amenities === 'string') {
      amenities = amenities.split(',').map((s) => s.trim()).filter(Boolean);
    }

    const uploadedImages = [];
    if (Array.isArray(req.files) && req.files.length > 0) {
      for (let i = 0; i < req.files.length; i++) {
        const img = await uploadImageFile(req.files[i]);
        uploadedImages.push({ ...img, isPrimary: i === 0 });
      }
    }

    const urlImages = parseJsonField(body.imageUrls, []);
    if (Array.isArray(urlImages) && urlImages.length > 0) {
      urlImages.forEach((url, idx) => {
        if (typeof url === 'string' && url.trim()) {
          uploadedImages.push({
            url: url.trim(),
            publicId: '',
            caption: body.title || 'Property image',
            isPrimary: uploadedImages.length === 0 && idx === 0,
          });
        }
      });
    }

    const snapshot = (await fetchAgentSnapshot(req.user.id)) || {
      name: req.user.name || '',
      email: req.user.email || '',
      phone: '',
      agencyName: '',
    };

    const property = await Property.create({
      title: body.title,
      description: body.description,
      listingType: body.listingType,
      propertyType: body.propertyType,
      status: body.status || 'Available',
      price: Number(body.price),
      securityDeposit: Number(body.securityDeposit || 0),
      maintenanceCharge: Number(body.maintenanceCharge || 0),
      bhk: Number(body.bhk || 0),
      bedrooms: Number(body.bedrooms || 0),
      bathrooms: Number(body.bathrooms || 0),
      areaSqFt: Number(body.areaSqFt),
      furnishing: body.furnishing || 'Semi-Furnished',
      floor: body.floor || '',
      totalFloors: Number(body.totalFloors || 1),
      facing: body.facing || 'East',
      ageOfProperty: body.ageOfProperty || '0-1 years',
      parking: body.parking || '1 Covered',
      amenities,
      images: uploadedImages,
      location,
      nearbyPlaces,
      agent: req.user.id,
      agentSnapshot: snapshot,
      isFeatured: body.isFeatured === true || body.isFeatured === 'true',
    });

    res.status(201).json({ success: true, message: 'Property created successfully', data: property });
  } catch (err) {
    next(err);
  }
};

exports.listProperties = async (req, res, next) => {
  try {
    const { listingType, propertyType, status, featured, agentId, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (listingType) filter.listingType = listingType;
    if (propertyType) filter.propertyType = propertyType;
    if (status) filter.status = status;
    if (featured === 'true') filter.isFeatured = true;
    if (agentId) filter.agent = agentId;

    const skip = (Number(page) - 1) * Number(limit);
    const [properties, total] = await Promise.all([
      Property.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Property.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: properties,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyListings = async (req, res, next) => {
  try {
    const properties = await Property.find({ agent: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: properties });
  } catch (err) {
    next(err);
  }
};

exports.getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    if (req.query.trackView !== 'false' && !req.headers['x-internal-key']) {
      property.viewsCount += 1;
      await property.save();
    }

    // Refresh live agent contact snapshot when available
    const liveAgent = await fetchAgentSnapshot(property.agent.toString());
    if (liveAgent && liveAgent.name) {
      property.agentSnapshot = liveAgent;
    }

    res.json({ success: true, data: property });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid property ID' });
    }
    next(err);
  }
};

exports.updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    if (req.user.role !== 'admin' && property.agent.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only edit your own listings' });
    }

    const body = req.body;
    const scalarFields = [
      'title',
      'description',
      'listingType',
      'propertyType',
      'status',
      'furnishing',
      'floor',
      'facing',
      'ageOfProperty',
      'parking',
    ];
    scalarFields.forEach((f) => {
      if (body[f] !== undefined) property[f] = body[f];
    });

    ['price', 'securityDeposit', 'maintenanceCharge', 'bhk', 'bedrooms', 'bathrooms', 'areaSqFt', 'totalFloors'].forEach((f) => {
      if (body[f] !== undefined && body[f] !== '') property[f] = Number(body[f]);
    });

    if (body.isFeatured !== undefined && req.user.role === 'admin') {
      property.isFeatured = body.isFeatured === true || body.isFeatured === 'true';
    }

    if (body.amenities !== undefined) {
      let amenities = parseJsonField(body.amenities, []);
      if (typeof amenities === 'string') {
        amenities = amenities.split(',').map((s) => s.trim()).filter(Boolean);
      }
      property.amenities = amenities;
    }

    if (body.location !== undefined) {
      property.location = parseJsonField(body.location, property.location);
    }
    if (body.nearbyPlaces !== undefined) {
      property.nearbyPlaces = parseJsonField(body.nearbyPlaces, property.nearbyPlaces);
    }

    if (Array.isArray(req.files) && req.files.length > 0) {
      for (const file of req.files) {
        const img = await uploadImageFile(file);
        property.images.push({ ...img, isPrimary: property.images.length === 0 });
      }
    }

    await property.save();
    res.json({ success: true, message: 'Property updated successfully', data: property });
  } catch (err) {
    next(err);
  }
};

exports.updatePropertyStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Available', 'Sold', 'Rented'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    if (req.user.role !== 'admin' && property.agent.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    property.status = status;
    await property.save();
    res.json({ success: true, message: `Property marked as ${status}`, data: property });
  } catch (err) {
    next(err);
  }
};

exports.uploadImages = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    if (req.user.role !== 'admin' && property.agent.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No image files uploaded' });
    }
    const added = [];
    for (const file of req.files) {
      const img = await uploadImageFile(file);
      const entry = { ...img, isPrimary: property.images.length === 0 && added.length === 0 };
      property.images.push(entry);
      added.push(entry);
    }
    await property.save();
    res.json({ success: true, message: `${added.length} image(s) uploaded`, data: property });
  } catch (err) {
    next(err);
  }
};

exports.deleteImage = async (req, res, next) => {
  try {
    const { id, imageId } = req.params;
    const property = await Property.findById(id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    if (req.user.role !== 'admin' && property.agent.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const img = property.images.id(imageId);
    if (!img) return res.status(404).json({ success: false, message: 'Image not found' });
    const wasPrimary = img.isPrimary;
    await deleteImageFile(img.publicId);
    property.images.pull(imageId);
    if (wasPrimary && property.images.length > 0) {
      property.images[0].isPrimary = true;
    }
    await property.save();
    res.json({ success: true, message: 'Image removed', data: property });
  } catch (err) {
    next(err);
  }
};

exports.setPrimaryImage = async (req, res, next) => {
  try {
    const { id, imageId } = req.params;
    const property = await Property.findById(id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    if (req.user.role !== 'admin' && property.agent.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    property.images.forEach((img) => {
      img.isPrimary = img._id.toString() === imageId;
    });
    await property.save();
    res.json({ success: true, message: 'Primary image updated', data: property });
  } catch (err) {
    next(err);
  }
};

exports.deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    if (req.user.role !== 'admin' && property.agent.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own listings' });
    }
    for (const img of property.images) {
      await deleteImageFile(img.publicId);
    }
    await property.deleteOne();
    res.json({ success: true, message: 'Property deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.getInternalStats = async (req, res, next) => {
  try {
    const [
      totalProperties,
      forSale,
      forRent,
      availableSale,
      availableRent,
      soldCount,
      rentedCount,
      byTypeAgg,
      byCityAgg,
      recentProperties,
    ] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ listingType: 'buy' }),
      Property.countDocuments({ listingType: 'rent' }),
      Property.countDocuments({ listingType: 'buy', status: 'Available' }),
      Property.countDocuments({ listingType: 'rent', status: 'Available' }),
      Property.countDocuments({ status: 'Sold' }),
      Property.countDocuments({ status: 'Rented' }),
      Property.aggregate([{ $group: { _id: '$propertyType', count: { $sum: 1 } } }]),
      Property.aggregate([
        { $group: { _id: '$location.city', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Property.find().select('title listingType propertyType price status location.city createdAt').sort({ createdAt: -1 }).limit(6),
    ]);

    res.json({
      success: true,
      data: {
        totalProperties,
        forSale,
        forRent,
        availableSale,
        availableRent,
        soldCount,
        rentedCount,
        byType: byTypeAgg.map((i) => ({ name: i._id, count: i.count })),
        byCity: byCityAgg.map((i) => ({ name: i._id, count: i.count })),
        recentProperties,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getInternalProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    res.json({ success: true, data: property });
  } catch (err) {
    next(err);
  }
};
