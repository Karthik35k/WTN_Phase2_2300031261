const Property = require('../models/Property');

exports.searchProperties = async (req, res, next) => {
  try {
    const {
      q,
      city,
      locality,
      listingType,
      propertyType,
      bhk,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      furnishing,
      status,
      includeAllStatuses,
      sort = 'latest',
      page = 1,
      limit = 9,
    } = req.query;

    const filter = {};

    if (includeAllStatuses !== 'true') {
      if (status) {
        filter.status = status;
      } else {
        filter.status = { $in: ['Available', 'Sold', 'Rented'] };
      }
    }

    if (listingType && ['buy', 'rent'].includes(listingType.toLowerCase())) {
      filter.listingType = listingType.toLowerCase();
    }

    if (propertyType && propertyType !== 'All') {
      const types = propertyType.split(',').map((s) => s.trim()).filter(Boolean);
      filter.propertyType = types.length > 1 ? { $in: types } : types[0];
    }

    if (city && city.trim()) {
      filter['location.city'] = { $regex: city.trim(), $options: 'i' };
    }

    if (locality && locality.trim()) {
      filter['location.locality'] = { $regex: locality.trim(), $options: 'i' };
    }

    if (q && q.trim()) {
      const rx = { $regex: q.trim(), $options: 'i' };
      filter.$or = [
        { title: rx },
        { description: rx },
        { 'location.city': rx },
        { 'location.locality': rx },
        { 'location.address': rx },
        { 'location.pincode': rx },
      ];
    }

    if (bhk !== undefined && bhk !== '' && bhk !== 'All') {
      const bhkVal = Number(bhk);
      if (!Number.isNaN(bhkVal)) {
        filter.bhk = bhkVal >= 4 ? { $gte: 4 } : bhkVal;
      }
    }

    if (bedrooms !== undefined && bedrooms !== '' && bedrooms !== 'All') {
      const bedVal = Number(bedrooms);
      if (!Number.isNaN(bedVal)) filter.bedrooms = { $gte: bedVal };
    }

    if (bathrooms !== undefined && bathrooms !== '' && bathrooms !== 'All') {
      const bathVal = Number(bathrooms);
      if (!Number.isNaN(bathVal)) filter.bathrooms = { $gte: bathVal };
    }

    if (furnishing && furnishing !== 'All') {
      filter.furnishing = furnishing;
    }

    if (minPrice !== undefined && minPrice !== '' || maxPrice !== undefined && maxPrice !== '') {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1, createdAt: -1 };
    if (sort === 'price_desc') sortObj = { price: -1, createdAt: -1 };
    if (sort === 'area_desc') sortObj = { areaSqFt: -1 };
    if (sort === 'popular') sortObj = { viewsCount: -1, createdAt: -1 };
    if (sort === 'latest') sortObj = { createdAt: -1 };

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 9));
    const skip = (safePage - 1) * safeLimit;

    const [results, total] = await Promise.all([
      Property.find(filter).sort(sortObj).skip(skip).limit(safeLimit),
      Property.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: results,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        pages: Math.max(1, Math.ceil(total / safeLimit)),
      },
      appliedFilters: { q, city, locality, listingType, propertyType, bhk, minPrice, maxPrice, bedrooms, bathrooms, sort },
    });
  } catch (err) {
    next(err);
  }
};

exports.getFacets = async (req, res, next) => {
  try {
    const [cities, localitiesByCity, priceRanges, propertyTypes] = await Promise.all([
      Property.aggregate([
        { $group: { _id: '$location.city', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]),
      Property.aggregate([
        { $group: { _id: { city: '$location.city', locality: '$location.locality' }, count: { $sum: 1 } } },
        { $sort: { '_id.city': 1, '_id.locality': 1 } },
      ]),
      Property.aggregate([
        {
          $group: {
            _id: '$listingType',
            minPrice: { $min: '$price' },
            maxPrice: { $max: '$price' },
            count: { $sum: 1 },
          },
        },
      ]),
      Property.distinct('propertyType'),
    ]);

    const localities = {};
    localitiesByCity.forEach(({ _id }) => {
      if (!_id.city) return;
      if (!localities[_id.city]) localities[_id.city] = [];
      if (_id.locality) localities[_id.city].push(_id.locality);
    });

    res.json({
      success: true,
      data: {
        cities: cities.filter((c) => c._id).map((c) => ({ name: c._id, count: c.count })),
        localities,
        priceRanges,
        propertyTypes,
      },
    });
  } catch (err) {
    next(err);
  }
};
