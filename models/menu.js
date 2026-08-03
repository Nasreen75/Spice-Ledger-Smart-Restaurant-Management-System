const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema({
  id: Number,
  name: String,
  desc: String,
  price: Number,
  category: String,
  veg: Boolean,
  timesOrdered: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model("Menu", menuSchema);