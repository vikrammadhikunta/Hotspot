const Listing = require("../modals/listing.js");
const ExpressError = require("../ExpressError.js");
require("dotenv").config();
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req, res) => {
    const Alllistings = await Listing.find({});
    if (!Alllistings.length) {
        req.flash("error", "No listings found.");
        res.redirect("/listings");
        return;
    }
    res.render("index.ejs", { Alllistings });
};

module.exports.renderNewform = (req, res) => {
    res.render("add.ejs");
};

module.exports.showlistings = async (req, res) => {
    const { id } = req.params;
    const data = await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");

    if (!data) {
        req.flash("error", "Could not find this listing.");
        return res.redirect("/listings");
    }
    res.render("show.ejs", { data });
};

module.exports.addListing = async (req, res) => {
    const { filename, path: url } = req.file;
    const { title, description, price, country, location } = req.body;
    
    result = await geocodingClient.forwardGeocode({
        query: location,
        limit: 1
    }).send();

    const newListing = new Listing({
        title,
        description,
        price,
        country,
        location,
        image: { url, filename },
        owner: req.user._id,
        geometry: result.body.features[0].geometry
    });

    await newListing.save();

    req.flash("success", "New Listing Created");
    res.redirect("/listings");
};

module.exports.editListingForm = async (req, res) => {
    const { id } = req.params;
    const data = await Listing.findById(id);

    if (!data) {
        req.flash("error", "Could not find this listing for editing.");
        return res.redirect("/listings");
    }

    res.render("edit.ejs", { data });
};

module.exports.updateListing = async (req, res) => {
    const { id } = req.params;
    const { title, description, price, country, location } = req.body;

    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Could not find this listing for updating.");
        return res.redirect("/listings");
    }

    listing.title = title;
    listing.description = description;
    listing.price = price;
    listing.country = country;
    listing.location = location;

    if (req.file) {
        const { filename, path: url } = req.file;
        listing.image = { url, filename };
    }

    await listing.save();

    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListings = async (req, res) => {
    const { id } = req.params;
    const deletedListing = await Listing.findByIdAndDelete(id);

    if (!deletedListing) {
        req.flash("error", "Could not delete this listing.");
        return res.redirect("/listings");
    }

    req.flash("success", "Listing Deleted");
    res.redirect("/listings");
};
