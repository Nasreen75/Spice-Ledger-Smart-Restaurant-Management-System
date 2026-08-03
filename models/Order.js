const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  customerName: String,
  tableNumber: Number,
  lineItems: Array,
  subtotal: Number,
  discount: Number,
  tax: Number,
  grandTotal: Number,
  loyaltyPoints: Number,
  status: {
    type: String,
    default: "Received"
  },
  placedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Order", orderSchema);