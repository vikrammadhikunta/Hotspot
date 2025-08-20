
const mongoose = require('mongoose');
const inidata = require("./data.js");
const Listings = require("../modals/listing.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
require("dotenv").config();
dbURL = process.env.ATLASDB_URL;
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

async function main(){
    await mongoose.connect(dbURL);
}

main().then(()=>{
    console.log("Connection Successful");
}).catch((err)=>{
    console.log(err);
})

const result = async (location) => {
    return await geocodingClient.forwardGeocode({
        query: location,
        limit: 1
    })
    .send();
};

const initdata = async () => {
    try {
        await Listings.deleteMany({}); // Clear the Listings collection
        
        // Use Promise.all to handle asynchronous mapping
        const updatedData = await Promise.all(
            inidata.data.map(async (obj) => {
                const geoResult = await result(obj.location);
                return {
                    ...obj,
                    owner: '674721ce8d72e738edb39fcc',
                    geometry: geoResult.body.features[0].geometry
                };
            })
        );

        await Listings.insertMany(updatedData); // Insert updated data
        console.log("Data is initialized");
    } catch (error) {
        console.error("Error initializing data:", error);
    }
};
// console.log(mapToken);
initdata();

module.exports = Listings;
