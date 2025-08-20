const express = require('express');
const router = express.Router();
const { isLoggedIn, isowner } = require('../middleware.js');
const ExpressError = require('../ExpressError.js');
const { listingSchema } = require('../Schema.js');
const { index, renderNewform, showlistings, addListing, editListingForm, updateListing, deleteListings } = require('../controllers/listing.js');
const multer = require('multer');
const { storage } = require('../cloudConfig.js');
const upload = multer({ storage });

require('dotenv').config();

function asyncWrap(fn) {
    return function (req, res, next) {
        fn(req, res, next).catch((err) => next(err));
    };
}

const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate({ listings: req.body });
    if (error) {
        const errMsg = error.details.map((el) => el.message).join(',');
        return next(new ExpressError(400, errMsg)); // Custom error handler
    }
    next();
};

const validateFile = (req, res, next) => {
    if (req.file && !['image/jpeg', 'image/png', 'image/jpg'].includes(req.file.mimetype)) {
        return next(new ExpressError(400, 'Invalid file type. Only JPEG, JPG, PNG are allowed.'));
    }
    next();
};

router
  .route('/')
  .get(asyncWrap(index)) // Get all listings
  .post(
    isLoggedIn, 
    upload.single('image'), // Handle file upload
               // File type validation
    validateListing,        // Validate listing input
    asyncWrap(addListing)   // Add new listing
  );

router.get('/new', isLoggedIn, renderNewform); // Form for new listing

router
  .route('/:id')
  .get(asyncWrap(showlistings)) // Get a specific listing by ID
  .put(
    isLoggedIn, 
    isowner,                  // Ensure the user owns the listing
    upload.single('image'),    // Handle file upload
                 // File type validation
    validateListing,          // Validate listing input
    asyncWrap(updateListing)  // Update listing
  )
  .delete(isLoggedIn, isowner, asyncWrap(deleteListings)); // Delete listing

router.get('/:id/edit', isLoggedIn, isowner, asyncWrap(editListingForm)); // Edit listing form

module.exports = router;
