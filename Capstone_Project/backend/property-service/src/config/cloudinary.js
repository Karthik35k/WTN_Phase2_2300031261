const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
const config = require('./env');

if (config.CLOUDINARY.enabled) {
  cloudinary.config({
    cloud_name: config.CLOUDINARY.cloud_name,
    api_key: config.CLOUDINARY.api_key,
    api_secret: config.CLOUDINARY.api_secret,
  });
}

const uploadDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const uploadImageFile = async (file) => {
  if (config.CLOUDINARY.enabled) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'estatehub_properties',
      resource_type: 'image',
    });
    fs.unlink(file.path, () => {});
    return {
      url: result.secure_url,
      publicId: result.public_id,
      caption: file.originalname.replace(/\.[^/.]+$/, ''),
    };
  }
  const filename = path.basename(file.path);
  return {
    url: `${config.GATEWAY_PUBLIC_URL}/uploads/${filename}`,
    publicId: `local:${filename}`,
    caption: file.originalname.replace(/\.[^/.]+$/, ''),
  };
};

const deleteImageFile = async (publicId) => {
  if (!publicId) return;
  if (publicId.startsWith('local:')) {
    const filename = publicId.replace('local:', '');
    const filePath = path.join(uploadDir, filename);
    if (fs.existsSync(filePath)) fs.unlink(filePath, () => {});
    return;
  }
  if (config.CLOUDINARY.enabled) {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (err) {
      console.warn('[PropertyService] Cloudinary destroy skipped:', err.message);
    }
  }
};

module.exports = { uploadDir, uploadImageFile, deleteImageFile };
