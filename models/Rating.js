const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema({

    customerName: String,

    tableNumber: String,

    orderId: Number,

    rating: Number,

    feedback: String,

    createdAt: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model("Rating", ratingSchema);