const Listing = require("../modals/listing.js");
const Review = require("../modals/review.js");

module.exports.addReview = async(req, res) => {
    try {
        let listings = await Listing.findById(req.params.id);
        // console.log(listings);
        let newreview = new Review(req.body.review); 
        newreview.author = req.user;
        
        await newreview.save();
        listings.reviews.push(newreview);
        await listings.save();

        req.flash("success", "Review added successfully!");
        res.redirect(`/listings/${listings._id}`);
    } catch (error) {
        req.flash("error", "Something went wrong while adding the review.");
        res.redirect(`/listings/${req.params.id}`);
    }
};

module.exports.deleteReview = async(req, res) => {
    try {
        let {id, reviewId} = req.params;
        await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
        await Review.findByIdAndDelete(reviewId);

        req.flash("success", "Review deleted successfully!");
        res.redirect(`/listings/${id}`);
    } catch (error) {
        req.flash("error", "Could not delete the review.");
        res.redirect(`/listings/${req.params.id}`);
    }
};
