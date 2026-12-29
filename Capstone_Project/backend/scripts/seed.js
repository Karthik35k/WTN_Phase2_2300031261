require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/realestate_db';

const User = require('../auth-service/src/models/User');
const Property = require('../property-service/src/models/Property');
const Enquiry = require('../enquiry-service/src/models/Enquiry');
const SiteVisit = require('../visit-service/src/models/SiteVisit');
const Notification = require('../notification-service/src/models/Notification');

const photos = {
  apt1: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
  apt2: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
  apt3: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
  apt4: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
  apt5: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80',
  villa1: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
  villa2: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
  villa3: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  house1: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
  house2: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80',
  interior1: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
  interior2: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80',
  bedroom1: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
  plot1: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
  plot2: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
};

const mkImages = (urls, title) =>
  urls.map((url, i) => ({
    url,
    publicId: '',
    caption: i === 0 ? `${title} - Exterior` : `${title} - View ${i + 1}`,
    isPrimary: i === 0,
  }));

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB for seeding:', MONGO_URI);

  // Clear existing collections for deterministic seed
  await Promise.all([
    User.deleteMany({}),
    Property.deleteMany({}),
    Enquiry.deleteMany({}),
    SiteVisit.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const adminPass = await bcrypt.hash('Admin@123', 10);
  const agentPass = await bcrypt.hash('Agent@123', 10);
  const custPass = await bcrypt.hash('Customer@123', 10);

  const users = await User.insertMany([
    {
      name: 'System Admin',
      email: 'admin@estatehub.com',
      password: adminPass,
      phone: '+91 98480 00001',
      role: 'admin',
      bio: 'Platform administrator overseeing users, listings, and operations.',
      address: { street: 'MG Road', city: 'Vijayawada', state: 'Andhra Pradesh', pincode: '520010' },
      isActive: true,
    },
    {
      name: 'Ramesh Reddy',
      email: 'ramesh.agent@estatehub.com',
      password: agentPass,
      phone: '+91 98481 22334',
      role: 'agent',
      agencyName: 'Krishna Valley Estates',
      licenseNumber: 'AP-RERA-2024-1042',
      experienceYears: 9,
      bio: 'Senior real estate consultant specializing in residential apartments and gated communities in Vijayawada.',
      address: { street: 'Benz Circle', city: 'Vijayawada', state: 'Andhra Pradesh', pincode: '520010' },
      isActive: true,
    },
    {
      name: 'Priya Sharma',
      email: 'priya.agent@estatehub.com',
      password: agentPass,
      phone: '+91 98660 55442',
      role: 'agent',
      agencyName: 'PrimeNest Realty',
      licenseNumber: 'TS-RERA-2023-8821',
      experienceYears: 7,
      bio: 'Helping families find luxury villas, apartments, and rental homes across Hyderabad & Visakhapatnam.',
      address: { street: 'Gachibowli', city: 'Hyderabad', state: 'Telangana', pincode: '500032' },
      isActive: true,
    },
    {
      name: 'Karthik Nair',
      email: 'karthik.customer@estatehub.com',
      password: custPass,
      phone: '+91 97011 88990',
      role: 'customer',
      bio: 'Looking for a spacious 2BHK apartment in Vijayawada near Benz Circle.',
      address: { street: 'Patamata', city: 'Vijayawada', state: 'Andhra Pradesh', pincode: '520010' },
      isActive: true,
    },
    {
      name: 'Ananya Rao',
      email: 'ananya.customer@estatehub.com',
      password: custPass,
      phone: '+91 99490 11223',
      role: 'customer',
      address: { street: 'Madhapur', city: 'Hyderabad', state: 'Telangana', pincode: '500081' },
      isActive: true,
    },
  ]);

  const [admin, agent1, agent2, customer1, customer2] = users;

  const snap1 = {
    name: agent1.name,
    email: agent1.email,
    phone: agent1.phone,
    agencyName: agent1.agencyName,
  };
  const snap2 = {
    name: agent2.name,
    email: agent2.email,
    phone: agent2.phone,
    agencyName: agent2.agencyName,
  };

  const propertyDocs = [
    {
      title: 'Skyline Crest 2BHK Apartment in Benz Circle',
      description:
        'Modern East-facing 2BHK apartment located just 400m from Benz Circle junction in Vijayawada. Features modular kitchen, spacious balcony with city view, 24/7 power backup, covered car parking, and gated security. Ideal for families and IT professionals.',
      listingType: 'buy',
      propertyType: 'Apartment',
      status: 'Available',
      price: 5400000,
      maintenanceCharge: 2500,
      bhk: 2,
      bedrooms: 2,
      bathrooms: 2,
      areaSqFt: 1240,
      furnishing: 'Semi-Furnished',
      floor: '5th',
      totalFloors: 9,
      facing: 'East',
      ageOfProperty: '1-2 years',
      parking: '1 Covered Car',
      amenities: ['Lift', 'Power Backup', 'Covered Parking', '24x7 Security', 'CCTV', 'Gym', 'Children Play Area', 'Intercom'],
      images: mkImages([photos.apt1, photos.apt2, photos.interior1, photos.bedroom1], 'Skyline Crest 2BHK'),
      location: {
        address: 'Plot 42, Skyline Crest Residency, Near Trendset Mall, Benz Circle',
        locality: 'Benz Circle',
        city: 'Vijayawada',
        state: 'Andhra Pradesh',
        pincode: '520010',
        coordinates: { lat: 16.4971, lng: 80.6533 },
      },
      nearbyPlaces: {
        schools: [
          { name: 'Atkinson Senior Secondary School', distance: '1.2 km' },
          { name: 'Delhi Public School Vijayawada', distance: '3.1 km' },
        ],
        hospitals: [
          { name: 'Ramesh Hospitals', distance: '0.9 km' },
          { name: 'Manipal Super Specialty Hospital', distance: '3.8 km' },
        ],
        transport: [
          { name: 'Benz Circle Bus Stop', distance: '0.4 km' },
          { name: 'Vijayawada Junction Railway Station', distance: '5.2 km' },
          { name: 'Vijayawada International Airport', distance: '17 km' },
        ],
      },
      agent: agent1._id,
      agentSnapshot: snap1,
      viewsCount: 184,
      isFeatured: true,
    },
    {
      title: 'Krishna Heights 2BHK Apartment for Rent in Moghalrajpuram',
      description:
        'Well-ventilated 2BHK flat for rent in the peaceful residential hub of Moghalrajpuram, Vijayawada. Close to Siddhartha College, supermarkets, and MG Road. Comes with wardrobes, AC in master bedroom, chimney, and dedicated bike & car parking.',
      listingType: 'rent',
      propertyType: 'Apartment',
      status: 'Available',
      price: 18500,
      securityDeposit: 55000,
      maintenanceCharge: 1800,
      bhk: 2,
      bedrooms: 2,
      bathrooms: 2,
      areaSqFt: 1120,
      furnishing: 'Furnished',
      floor: '3rd',
      totalFloors: 5,
      facing: 'North',
      ageOfProperty: '2-3 years',
      parking: '1 Covered Car',
      amenities: ['Lift', 'Power Backup', 'AC', 'Modular Kitchen', '24x7 Security', 'Water Softener'],
      images: mkImages([photos.apt3, photos.apt4, photos.interior2, photos.bedroom1], 'Krishna Heights 2BHK'),
      location: {
        address: 'Flat 302, Krishna Heights, Near Pinnamaneni Polyclinic Road, Moghalrajpuram',
        locality: 'Moghalrajpuram',
        city: 'Vijayawada',
        state: 'Andhra Pradesh',
        pincode: '520010',
        coordinates: { lat: 16.5048, lng: 80.6401 },
      },
      nearbyPlaces: {
        schools: [
          { name: 'NSM Public School', distance: '1.4 km' },
          { name: 'Siddhartha Public School', distance: '0.7 km' },
        ],
        hospitals: [
          { name: 'Pinnamaneni Siddhartha Hospital', distance: '0.6 km' },
          { name: 'Andhra Hospitals', distance: '2.1 km' },
        ],
        transport: [
          { name: 'MG Road Bus Corridor', distance: '0.5 km' },
          { name: 'Vijayawada Junction', distance: '4.1 km' },
        ],
      },
      agent: agent1._id,
      agentSnapshot: snap1,
      viewsCount: 142,
      isFeatured: true,
    },
    {
      title: 'Emerald Park 2BHK Gated Apartment in Patamata',
      description:
        'Brand new ready-to-move 2BHK apartment in a serene gated community in Patamata, Vijayawada. Features clubhouse, swimming pool, landscaped gardens, jogging track, and solar fencing. Zero brokerage direct listing.',
      listingType: 'buy',
      propertyType: 'Apartment',
      status: 'Available',
      price: 4850000,
      maintenanceCharge: 2200,
      bhk: 2,
      bedrooms: 2,
      bathrooms: 2,
      areaSqFt: 1185,
      furnishing: 'Unfurnished',
      floor: '2nd',
      totalFloors: 7,
      facing: 'East',
      ageOfProperty: '0-1 years',
      parking: '1 Covered Car',
      amenities: ['Swimming Pool', 'Clubhouse', 'Lift', 'Power Backup', 'Gym', 'CCTV', 'Rainwater Harvesting', 'Garden'],
      images: mkImages([photos.apt5, photos.apt1, photos.interior1], 'Emerald Park 2BHK'),
      location: {
        address: 'Tower B, Emerald Park Enclave, High School Road, Patamata',
        locality: 'Patamata',
        city: 'Vijayawada',
        state: 'Andhra Pradesh',
        pincode: '520010',
        coordinates: { lat: 16.4945, lng: 80.6652 },
      },
      nearbyPlaces: {
        schools: [
          { name: 'NSM Public School Patamata', distance: '0.5 km' },
          { name: 'KCP Siddhartha Adarsh School', distance: '2.3 km' },
        ],
        hospitals: [
          { name: 'Nagarjuna Hospital', distance: '1.8 km' },
          { name: 'Ramesh Hospitals', distance: '2.4 km' },
        ],
        transport: [
          { name: 'Patamata Bus Stop', distance: '0.6 km' },
          { name: 'Autonagar Terminal', distance: '2.9 km' },
        ],
      },
      agent: agent1._id,
      agentSnapshot: snap1,
      viewsCount: 96,
      isFeatured: true,
    },
    {
      title: 'Royal Enclave 3BHK Luxury Apartment in Gunadala',
      description:
        'Spacious 3BHK corner apartment with panoramic hill views in Gunadala, Vijayawada. Three wide balconies, Italian marble flooring, dedicated pooja room, and dual parking spaces.',
      listingType: 'buy',
      propertyType: 'Apartment',
      status: 'Available',
      price: 7600000,
      maintenanceCharge: 3200,
      bhk: 3,
      bedrooms: 3,
      bathrooms: 3,
      areaSqFt: 1850,
      furnishing: 'Semi-Furnished',
      floor: '7th',
      totalFloors: 10,
      facing: 'North-East',
      ageOfProperty: '0-1 years',
      parking: '2 Covered Cars',
      amenities: ['Lift', 'Gym', 'Swimming Pool', 'Clubhouse', 'Power Backup', 'EV Charging', '24x7 Security'],
      images: mkImages([photos.apt4, photos.interior2, photos.apt2], 'Royal Enclave 3BHK'),
      location: {
        address: 'Flat 701, Royal Enclave, Eluru Road, Gunadala',
        locality: 'Gunadala',
        city: 'Vijayawada',
        state: 'Andhra Pradesh',
        pincode: '520004',
        coordinates: { lat: 16.5194, lng: 80.6632 },
      },
      nearbyPlaces: {
        schools: [{ name: 'St. Johns EM High School', distance: '0.8 km' }],
        hospitals: [{ name: 'Ayush Hospitals', distance: '1.1 km' }],
        transport: [{ name: 'Gunadala Railway Station', distance: '1.0 km' }],
      },
      agent: agent1._id,
      agentSnapshot: snap1,
      viewsCount: 121,
      isFeatured: true,
    },
    {
      title: 'Palm Meadows 4BHK Villa in Tadepalli',
      description:
        'Architect-designed triplex gated community villa located minutes from Prakasam Barrage and Amaravati corridor. Private lawn, home theatre room, solar water heater, and clubhouse access.',
      listingType: 'buy',
      propertyType: 'Villa',
      status: 'Available',
      price: 18500000,
      maintenanceCharge: 5000,
      bhk: 4,
      bedrooms: 4,
      bathrooms: 5,
      areaSqFt: 3450,
      furnishing: 'Furnished',
      floor: 'G+2',
      totalFloors: 3,
      facing: 'East',
      ageOfProperty: '1-2 years',
      parking: '2 Covered Cars',
      amenities: ['Private Garden', 'Swimming Pool', 'Clubhouse', 'Power Backup', 'Home Theatre', '24x7 Security', 'Solar Panels'],
      images: mkImages([photos.villa1, photos.villa2, photos.interior1], 'Palm Meadows 4BHK Villa'),
      location: {
        address: 'Villa 14, Palm Meadows, Bypass Road, Tadepalli',
        locality: 'Tadepalli',
        city: 'Vijayawada',
        state: 'Andhra Pradesh',
        pincode: '522501',
        coordinates: { lat: 16.4792, lng: 80.6134 },
      },
      nearbyPlaces: {
        schools: [{ name: 'KL International School', distance: '2.5 km' }],
        hospitals: [{ name: 'Manipal Hospital Tadepalli', distance: '1.2 km' }],
        transport: [{ name: 'NH-16 Corridor', distance: '0.5 km' }],
      },
      agent: agent1._id,
      agentSnapshot: snap1,
      viewsCount: 215,
      isFeatured: true,
    },
    {
      title: 'Gachibowli Serenity 3BHK Apartment for Rent',
      description:
        'Premium 3BHK apartment in a landmark high-rise near Financial District, Gachibowli. Fully furnished with smart TV, washing machine, refrigerator, high-speed fiber setup, and balcony overlook.',
      listingType: 'rent',
      propertyType: 'Apartment',
      status: 'Available',
      price: 42000,
      securityDeposit: 120000,
      maintenanceCharge: 4500,
      bhk: 3,
      bedrooms: 3,
      bathrooms: 3,
      areaSqFt: 1760,
      furnishing: 'Furnished',
      floor: '11th',
      totalFloors: 22,
      facing: 'West',
      ageOfProperty: '2-3 years',
      parking: '2 Covered Cars',
      amenities: ['Swimming Pool', 'Gym', 'Lift', 'Clubhouse', 'Power Backup', 'Jogging Track', '24x7 Security'],
      images: mkImages([photos.apt2, photos.interior1, photos.apt3], 'Gachibowli Serenity 3BHK'),
      location: {
        address: 'Tower A, Serenity Towers, Nanakramguda Road, Gachibowli',
        locality: 'Gachibowli',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500032',
        coordinates: { lat: 17.4401, lng: 78.3489 },
      },
      nearbyPlaces: {
        schools: [{ name: 'Oakridge International School', distance: '2.1 km' }],
        hospitals: [{ name: 'AIG Hospitals', distance: '1.6 km' }],
        transport: [{ name: 'Raidurg Metro Station', distance: '3.2 km' }],
      },
      agent: agent2._id,
      agentSnapshot: snap2,
      viewsCount: 165,
      isFeatured: true,
    },
    {
      title: 'Kondapur Urban Studio 2BHK Flat for Rent',
      description:
        'Bright and cozy 2BHK apartment near Botanical Garden in Kondapur, Hyderabad. Walking distance to tech parks, cafes, and supermarkets.',
      listingType: 'rent',
      propertyType: 'Apartment',
      status: 'Available',
      price: 29000,
      securityDeposit: 60000,
      maintenanceCharge: 2500,
      bhk: 2,
      bedrooms: 2,
      bathrooms: 2,
      areaSqFt: 1150,
      furnishing: 'Semi-Furnished',
      floor: '4th',
      totalFloors: 6,
      facing: 'East',
      ageOfProperty: '3-5 years',
      parking: '1 Covered Car',
      amenities: ['Lift', 'Power Backup', 'CCTV', 'Security', 'Covered Parking'],
      images: mkImages([photos.apt3, photos.bedroom1], 'Kondapur Urban 2BHK'),
      location: {
        address: 'Plot 88, Sri Sai Towers, Botanical Garden Rd, Kondapur',
        locality: 'Kondapur',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500084',
        coordinates: { lat: 17.4622, lng: 78.3568 },
      },
      nearbyPlaces: {
        schools: [{ name: 'Chirec International School', distance: '1.5 km' }],
        hospitals: [{ name: 'KIMS Hospital', distance: '1.9 km' }],
        transport: [{ name: 'HITEC City Metro', distance: '3.4 km' }],
      },
      agent: agent2._id,
      agentSnapshot: snap2,
      viewsCount: 88,
      isFeatured: false,
    },
    {
      title: 'Jubilee Courtyard Independent House',
      description:
        'Charming 3BHK independent house with spacious compound, terrace garden, rainwater harvesting, and ample car parking in a prime residential lane.',
      listingType: 'buy',
      propertyType: 'Independent House',
      status: 'Available',
      price: 11200000,
      maintenanceCharge: 0,
      bhk: 3,
      bedrooms: 3,
      bathrooms: 3,
      areaSqFt: 2400,
      furnishing: 'Semi-Furnished',
      floor: 'G+1',
      totalFloors: 2,
      facing: 'North',
      ageOfProperty: '3-5 years',
      parking: '2 Open + 1 Covered',
      amenities: ['Private Garden', 'Water Borewell', 'Terrace', 'Power Backup', 'Rainwater Harvesting'],
      images: mkImages([photos.house1, photos.house2, photos.interior2], 'Jubilee Courtyard House'),
      location: {
        address: 'H.No 14-2-91, Currency Nagar, Vijayawada',
        locality: 'Currency Nagar',
        city: 'Vijayawada',
        state: 'Andhra Pradesh',
        pincode: '520008',
        coordinates: { lat: 16.5122, lng: 80.6695 },
      },
      nearbyPlaces: {
        schools: [{ name: 'Sri Chaitanya Techno School', distance: '0.9 km' }],
        hospitals: [{ name: 'Manipal Hospital', distance: '2.7 km' }],
        transport: [{ name: 'NH-16 Bus Stop', distance: '0.5 km' }],
      },
      agent: agent1._id,
      agentSnapshot: snap1,
      viewsCount: 74,
      isFeatured: false,
    },
    {
      title: 'MVP Colony Sea-Breeze 3BHK Villa for Rent',
      description:
        'Elegant 3BHK duplex villa just 1 km from RK Beach in MVP Colony, Visakhapatnam. Ideal for corporate families and executives seeking serene coastal living.',
      listingType: 'rent',
      propertyType: 'Villa',
      status: 'Available',
      price: 48000,
      securityDeposit: 150000,
      maintenanceCharge: 2000,
      bhk: 3,
      bedrooms: 3,
      bathrooms: 4,
      areaSqFt: 2650,
      furnishing: 'Furnished',
      floor: 'G+1',
      totalFloors: 2,
      facing: 'East',
      ageOfProperty: '2-3 years',
      parking: '2 Covered Cars',
      amenities: ['Private Garden', 'AC', 'Power Backup', 'Security', 'Modular Kitchen', 'Terrace'],
      images: mkImages([photos.villa3, photos.villa2, photos.interior1], 'MVP Colony Villa'),
      location: {
        address: 'Sector 6, MVP Colony, Visakhapatnam',
        locality: 'MVP Colony',
        city: 'Visakhapatnam',
        state: 'Andhra Pradesh',
        pincode: '530017',
        coordinates: { lat: 17.7385, lng: 83.3344 },
      },
      nearbyPlaces: {
        schools: [{ name: 'Timpany School', distance: '1.8 km' }],
        hospitals: [{ name: 'Apollo Hospitals Health City', distance: '2.6 km' }],
        transport: [{ name: 'Visakhapatnam Railway Station', distance: '4.5 km' }],
      },
      agent: agent2._id,
      agentSnapshot: snap2,
      viewsCount: 112,
      isFeatured: false,
    },
    {
      title: 'CRDA Approved Residential Plot in Kankipadu',
      description:
        'Clear-title 240 sq. yd. corner residential plot inside an approved gated layout along Vijayawada–Machilipatnam Highway. Underground drainage, avenue plantation, and immediate registration.',
      listingType: 'buy',
      propertyType: 'Plot',
      status: 'Available',
      price: 3200000,
      maintenanceCharge: 0,
      bhk: 0,
      bedrooms: 0,
      bathrooms: 0,
      areaSqFt: 2160,
      furnishing: 'Unfurnished',
      floor: 'Ground',
      totalFloors: 1,
      facing: 'East',
      ageOfProperty: 'New Layout',
      parking: 'Open',
      amenities: ['Gated Layout', 'Underground Drainage', 'Street Lights', 'Park', '24x7 Security'],
      images: mkImages([photos.plot1, photos.plot2], 'Kankipadu Residential Plot'),
      location: {
        address: 'Plot 112, Green Horizon Layout, Kankipadu',
        locality: 'Kankipadu',
        city: 'Vijayawada',
        state: 'Andhra Pradesh',
        pincode: '521151',
        coordinates: { lat: 16.4337, lng: 80.7681 },
      },
      nearbyPlaces: {
        schools: [{ name: 'Vignan Public School', distance: '1.5 km' }],
        hospitals: [{ name: 'Government Hospital Kankipadu', distance: '1.2 km' }],
        transport: [{ name: 'NH-65 Bus Stop', distance: '0.3 km' }],
      },
      agent: agent1._id,
      agentSnapshot: snap1,
      viewsCount: 64,
      isFeatured: false,
    },
    {
      title: 'Banjara Hills Heritage 4BHK House',
      description:
        'Spacious luxury independent house on Road No. 12, Banjara Hills. Recently renovated with teakwood interiors, manicured lawn, and servant quarters.',
      listingType: 'buy',
      propertyType: 'Independent House',
      status: 'Sold',
      price: 32500000,
      maintenanceCharge: 0,
      bhk: 4,
      bedrooms: 4,
      bathrooms: 5,
      areaSqFt: 4100,
      furnishing: 'Furnished',
      floor: 'G+1',
      totalFloors: 2,
      facing: 'North-East',
      ageOfProperty: '5+ years',
      parking: '3 Covered Cars',
      amenities: ['Private Garden', 'Power Backup', 'CCTV', 'Servant Quarters', 'Solar Heater'],
      images: mkImages([photos.house2, photos.villa1], 'Banjara Hills 4BHK House'),
      location: {
        address: 'Road No. 12, Banjara Hills',
        locality: 'Banjara Hills',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500034',
        coordinates: { lat: 17.4156, lng: 78.4347 },
      },
      nearbyPlaces: {
        schools: [{ name: 'Nasr School', distance: '1.9 km' }],
        hospitals: [{ name: 'Care Hospitals Banjara Hills', distance: '1.4 km' }],
        transport: [{ name: 'Panjagutta Metro', distance: '2.8 km' }],
      },
      agent: agent2._id,
      agentSnapshot: snap2,
      viewsCount: 240,
      isFeatured: false,
    },
    {
      title: 'Poranki Sunshine 1BHK Apartment for Rent',
      description:
        'Compact and modern 1BHK apartment ideal for bachelors or young couples in Poranki, Vijayawada. Close to shopping centres and bus route.',
      listingType: 'rent',
      propertyType: 'Apartment',
      status: 'Rented',
      price: 9500,
      securityDeposit: 20000,
      maintenanceCharge: 800,
      bhk: 1,
      bedrooms: 1,
      bathrooms: 1,
      areaSqFt: 650,
      furnishing: 'Semi-Furnished',
      floor: '2nd',
      totalFloors: 4,
      facing: 'West',
      ageOfProperty: '2-3 years',
      parking: '1 Two-Wheeler',
      amenities: ['Lift', 'Power Backup', 'CCTV'],
      images: mkImages([photos.apt5, photos.bedroom1], 'Poranki Sunshine 1BHK'),
      location: {
        address: 'Poranki Main Road, Near D-Mart, Vijayawada',
        locality: 'Poranki',
        city: 'Vijayawada',
        state: 'Andhra Pradesh',
        pincode: '521137',
        coordinates: { lat: 16.4806, lng: 80.7081 },
      },
      nearbyPlaces: {
        schools: [{ name: 'Narayana E-Techno School', distance: '0.6 km' }],
        hospitals: [{ name: 'Kamineni Hospital', distance: '1.3 km' }],
        transport: [{ name: 'Poranki Centre Bus Stop', distance: '0.3 km' }],
      },
      agent: agent1._id,
      agentSnapshot: snap1,
      viewsCount: 53,
      isFeatured: false,
    },
  ];

  const properties = await Property.insertMany(propertyDocs);

  // Sample enquiry & visit records for dashboards
  const firstProp = properties[0]; // Skyline Crest 2BHK Vijayawada
  const secondProp = properties[1]; // Krishna Heights 2BHK Vijayawada

  const enq1 = await Enquiry.create({
    property: firstProp._id,
    customer: customer2._id,
    agent: agent1._id,
    customerName: customer2.name,
    customerEmail: customer2.email,
    customerPhone: customer2.phone,
    message: 'Interested in Skyline Crest 2BHK. Could you share the floor plan and registration timeline?',
    status: 'Contacted',
    agentNotes: 'Shared floor plan brochure on WhatsApp.',
  });

  const visitDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  await SiteVisit.create({
    property: secondProp._id,
    customer: customer2._id,
    agent: agent1._id,
    customerSnapshot: { name: customer2.name, email: customer2.email, phone: customer2.phone },
    visitDate,
    visitTime: '02:00 PM',
    status: 'Approved',
    notes: 'Would like to inspect parking and water supply as well.',
    agentMessage: 'Confirmed! I will meet you at the lobby gate.',
  });

  await Notification.insertMany([
    {
      recipient: agent1._id,
      sender: customer2._id,
      type: 'enquiry',
      title: `New Enquiry: ${firstProp.title}`,
      message: `${customer2.name} submitted an enquiry about floor plan and registration timeline.`,
      link: '/enquiries',
      isRead: false,
      metadata: { enquiryId: enq1._id },
    },
    {
      recipient: customer2._id,
      sender: agent1._id,
      type: 'visit_approved',
      title: `Site Visit Approved: ${secondProp.title}`,
      message: `Your visit on ${visitDate} at 02:00 PM has been approved by Ramesh Reddy.`,
      link: '/visits',
      isRead: false,
    },
    {
      recipient: admin._id,
      type: 'system',
      title: 'Platform Seeded Successfully',
      message: `Loaded ${users.length} users and ${properties.length} properties across Vijayawada, Hyderabad, and Visakhapatnam.`,
      link: '/admin/dashboard',
      isRead: false,
    },
  ]);

  // Pre-save one favorite property for customer1
  customer1.savedProperties = [firstProp._id];
  await customer1.save();

  console.log('\nSeed complete!');
  console.log(`Users created: ${users.length}`);
  console.log(`Properties created: ${properties.length} (including ${propertyDocs.filter((p) => p.location.city === 'Vijayawada' && p.bhk === 2).length} 2BHK in Vijayawada)`);
  console.log('\nDemo Credentials:');
  console.log('  Admin:    admin@estatehub.com / Admin@123');
  console.log('  Agent 1:  ramesh.agent@estatehub.com / Agent@123');
  console.log('  Agent 2:  priya.agent@estatehub.com / Agent@123');
  console.log('  Customer: karthik.customer@estatehub.com / Customer@123');

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
