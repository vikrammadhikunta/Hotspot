const Joi = require("joi");

// Schema for validating listings
module.exports.listingSchema = Joi.object({
  listings: Joi.object({
    title: Joi.string().required(), // Title is mandatory
    description: Joi.string().required(), // Description is mandatory
    image: Joi.string().uri().allow("", null), // Image URL is optional, but must be a valid URI if provided
    price: Joi.number().required().min(0), // Price is required, must be >= 0
    location: Joi.string().required(), // Location is mandatory
    country: Joi.string().required(), // Country is mandatory
  }).required(),
});

// Schema for validating reviews
module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().required().min(1).max(5), // Rating is required, must be between 1 and 5
    comment: Joi.string().required(), // Comment is mandatory
    createdAt: Joi.date().optional().allow("", null), // Date is optional, allows empty strings or null
  }).required(),
});