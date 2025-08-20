const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME, // Match .env variable
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET,
});

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'Wonderlust', // Desired folder name
        allowedFormats: ['jpg', 'jpeg', 'png'], // Valid formats
    },
});

module.exports = { cloudinary, storage };
