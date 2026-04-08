const mongoose = require("mongoose");

const ratingAndReviewSchema = new mongoose.Schema({
    user: {
        type : mongoose.Schema.Types.ObjectId,
        require : true,
        ref : "User"
    },
    rating : {
        type : Number,
        required : true
    },
    review :{
        tyoe : String,
        required : true,
        trim : true
    }
})

module.exports = mongoose.model("RatingAndReview",ratingAndReviewSchema);