
const mongoose = require('mongoose');
const review = require('./review.js');


const listingSchema = new mongoose.Schema({
    title : {
        type : String,
        required : true
    },
    description : String,
    image : {
       url:String,
       filename :String
    },
    price : Number,
    location : String,
    country : String,
    reviews : [
        {
            type : mongoose.Schema.Types.ObjectId,
            ref:"Review"
        },
    ],
    owner : 
        {
            type : mongoose.Schema.Types.ObjectId,
            ref:"User"
        },
    geometry : {
        type: {
            type: String, // Don't do `{ location: { type: String } }`
            enum: ['Point'], // 'location.type' must be 'Point'
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
        }
})


listingSchema.post("findOneAndDelete", async (listings) => {
    if (listings && listings.reviews && listings.reviews.length > 0) {
        try {
            await Review.deleteMany({ _id: { $in: listings.reviews } });
            // console.log("Associated reviews deleted successfully.");
        } catch (error) {
            console.error("Error deleting associated reviews:", error);
        }
    } else {
        // console.log("No associated reviews to delete.");
    }
});


const Listings = new mongoose.model("Listings",listingSchema);

module.exports = Listings;