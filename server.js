// ============================================================
// Spice Ledger — Node.js + Express backend
// Serves the menu, auto-calculates bills, and stores orders
// in memory (swap the "DATA STORE" section for a real DB
// like MySQL/MongoDB later without touching the routes).
// ============================================================
 
const express = require("express");
const path = require("path");
const cors = require("cors");
require("./config");
const Menu = require("./models/menu");  
const Order = require("./models/Order");
const User = require("./models/User");
const Rating = require("./models/Rating");
const bcrypt = require("bcrypt");
const app = express();
const PORT = process.env.PORT || 3000;
 
// The mobile app loads its HTML/JS from inside the device, not from this
// server, so its requests come from a different "origin". CORS has to be
// enabled or the browser/webview inside the app will block every request.
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "home.html"));
});
// ------------------------------------------------------------
// DATA STORE (in-memory — replace with a real DB when ready)
// ------------------------------------------------------------
let menu = [
  { id: 1, name: "Paneer Tikka", desc: "Chargrilled cottage cheese with spices", price: 220, category: "Starter", veg: true, timesOrdered: 0 },
  { id: 2, name: "Chicken 65", desc: "Spicy deep-fried chicken bites, South Indian style", price: 260, category: "Starter", veg: false, timesOrdered: 0 },
  { id: 3, name: "Veg Spring Rolls", desc: "Crispy rolls with veggie filling", price: 180, category: "Starter", veg: true, timesOrdered: 0 },
  { id: 4, name: "Butter Chicken", desc: "Creamy tomato based chicken curry", price: 320, category: "Main Course", veg: false, timesOrdered: 0 },
  { id: 5, name: "Paneer Butter Masala", desc: "Cottage cheese in rich tomato gravy", price: 280, category: "Main Course", veg: true, timesOrdered: 0 },
  { id: 6, name: "Veg Biryani", desc: "Fragrant rice with mixed vegetables", price: 240, category: "Main Course", veg: true, timesOrdered: 0 },
  { id: 7, name: "Chicken Biryani", desc: "Slow-cooked basmati rice with spiced chicken", price: 260, category: "Main Course", veg: false, timesOrdered: 0 },
  { id: 8, name: "Mutton Curry", desc: "Traditional slow-cooked mutton in spicy gravy", price: 300, category: "Main Course", veg: false, timesOrdered: 0 },
  { id: 9, name: "Butter Naan", desc: "Soft tandoor-baked flatbread brushed with butter", price: 45, category: "Breads", veg: true, timesOrdered: 0 },
  { id: 10, name: "Garlic Naan", desc: "Naan topped with roasted garlic and coriander", price: 55, category: "Breads", veg: true, timesOrdered: 0 },
  { id: 11, name: "Gulab Jamun (2 pc)", desc: "Soft milk-solid dumplings in rose-cardamom syrup", price: 80, category: "Desserts", veg: true, timesOrdered: 0 },
  { id: 12, name: "Gajar Ka Halwa", desc: "Slow-cooked carrot pudding with ghee and nuts", price: 100, category: "Desserts", veg: true, timesOrdered: 0 },
  { id: 13, name: "Masala Chaas", desc: "Spiced buttermilk, a cooling South Indian classic", price: 40, category: "Beverages", veg: true, timesOrdered: 0 },
  { id: 14, name: "Filter Coffee", desc: "Strong South Indian filter coffee", price: 35, category: "Beverages", veg: true, timesOrdered: 0 },
  { id: 15, name: "Fresh Lime Soda", desc: "Sweet, salted, or plain — served chilled", price: 50, category: "Beverages", veg: true, timesOrdered: 0 },
];
 
let orders = [];
let nextOrderId = 1;
 
// ------------------------------------------------------------
// BUSINESS RULES (the "automation" — tweak freely)
// ------------------------------------------------------------
const DISCOUNT_THRESHOLD = 1000; // auto 10% off orders at/above this subtotal
const DISCOUNT_RATE = 0.10;
const GST_RATE = 0.05;
const LOYALTY_RUPEES_PER_POINT = 50; // 1 loyalty point per ₹50 spent
 
async function computeBill(items) {
  const lineItems = await Promise.all(items.map(async ({ id, qty }) => {
    const item = await Menu.findOne({ id: id });
    if (!item) throw new Error(`Menu item ${id} not found`);
    if (qty <= 0) throw new Error(`Invalid quantity for ${item.name}`);
    return {
      id: item.id,
      name: item.name,
      price: item.price,
      qty,
      lineTotal: item.price * qty,
    };
  }));
 
  const subtotal = lineItems.reduce((sum, li) => sum + li.lineTotal, 0);
  const discountApplied = subtotal >= DISCOUNT_THRESHOLD;
  const discount = discountApplied ? Math.round(subtotal * DISCOUNT_RATE) : 0;
  const taxableAmount = subtotal - discount;
  const tax = Math.round(taxableAmount * GST_RATE);
  const grandTotal = taxableAmount + tax;
  const loyaltyPoints = Math.floor(grandTotal / LOYALTY_RUPEES_PER_POINT);
 
  return { lineItems, subtotal, discountApplied, discount, tax, grandTotal, loyaltyPoints };
}
 
// ------------------------------------------------------------
// ROUTES
// ------------------------------------------------------------
 
// GET /api/menu — full menu list
app.get("/api/menu", async (req, res) => {
  try {
    const menu = await Menu.find();
    res.json(menu);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
 
// POST /api/menu — add a new menu item
app.post("/api/menu", async (req, res) => {
    try {
 
        const menuItem = new Menu(req.body);
 
        await menuItem.save();
 
        res.json({
            success: true,
            message: "Menu item added successfully"
        });
 
    } catch (err) {
 
        res.status(500).json({
            success: false,
            error: err.message
        });
 
    }
 
});
 
// PUT /api/menu/:id — update a menu item
app.put("/api/menu/:id", async (req, res) => {
    try {
 
        await Menu.updateOne(
 
            { id: Number(req.params.id) },
 
            { $set: req.body }
 
        );
 
        res.json({
            success: true,
            message: "Menu updated successfully"
        });
 
    } catch (err) {
 
        res.status(500).json({
            success: false,
            error: err.message
        });
 
    }
 
});
 
// DELETE /api/menu/:id — delete a menu item
app.delete("/api/menu/:id", async (req, res) => {
 
    try {
 
        const id = Number(req.params.id);
 
        console.log("Delete Request ID:", id);
 
        const menuItem = await Menu.findOne({ id: id });
 
        console.log("Found Item:", menuItem);
 
        if (!menuItem) {
 
            return res.status(404).json({
                message: "Menu item not found"
            });
 
        }
 
        await Menu.deleteOne({ id: id });
 
        res.json({
            message: "Menu item deleted successfully"
        });
 
    } catch (err) {
 
        console.error(err);
 
        res.status(500).json({
            error: err.message
        });
 
    }
 
});
 
app.post("/api/bill/preview", async (req, res) => {
  try {
    const { items } = req.body;
    console.log("Items received:", items);
 
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "No items provided" });
    }
 
    const bill = await computeBill(items);
    res.json(bill);
 
  } catch (err) {
    console.error("Bill Error:", err);
    res.status(400).json({ error: err.message });
  }
});
 
// POST /api/orders — place an order (saves it + snapshot of the bill)
app.post("/api/orders", async (req, res) => {
  try {
    const { items, tableNumber, customerName ,customerEmail } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cannot place an empty order" });
    }
    const bill = await computeBill(items);
 
    for (const { id, qty } of items) {
 
  const result = await Menu.updateOne(
    { id: id },
    { $inc: { timesOrdered: qty } }
);
 
console.log("Menu Update Result:", result);
 
}
    const order = {
  id: nextOrderId++,
  customerName: customerName || "Guest",
  customerEmail: customerEmail || "",
  tableNumber: tableNumber || null,
  placedAt: new Date().toISOString(),
  status: "Received",
  ...bill,
}; 
    const savedOrder = await Order.create(order);
res.status(201).json(savedOrder);
  } catch (err) {
  console.error(err);
  res.status(400).json({ error: err.message });
}
});
app.get("/api/orders/my-orders/:email", async (req, res) => {
    try {
        const orders = await Order.find({
            customerEmail: req.params.email
        }).sort({ createdAt: -1 });
 
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
// GET /api/orders — kitchen / order history view
app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ placedAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/api/orders/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
 
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
 
    res.json(order);
 
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// GET /api/tables/status — Table-wise live dashboard data
app.get("/api/tables/status", async (req, res) => {
  try {
    const totalTables = 10; // మీ restaurant లో ఎన్ని టేబుల్స్ ఉన్నాయో ఇక్కడ మార్చండి
 
    // ఇంకా "Served" కాని ప్రతి ఆర్డర్‌ని తీసుకోండి (active orders)
    const activeOrders = await Order.find({
      status: { $ne: "Served" }
    }).sort({ placedAt: -1 });
 
    // ప్రతి table number కి, దాని లేటెస్ట్ active ఆర్డర్ మ్యాప్ చేయండి
    const tableMap = {};
    activeOrders.forEach(order => {
      const t = String(order.tableNumber || "").trim();
      if (t && !tableMap[t]) {
        tableMap[t] = {
          orderId: order._id,
          status: order.status,
          customerName: order.customerName,
          grandTotal: order.grandTotal,
          placedAt: order.placedAt,
          items: order.lineItems.map(li => `${li.name} x${li.qty}`)
        };
      }
    });
 
    // 1 నుండి totalTables వరకు ప్రతి టేబుల్ స్టేటస్ build చేయండి
    const tables = [];
    for (let i = 1; i <= totalTables; i++) {
      const key = String(i);
      if (tableMap[key]) {
        tables.push({ tableNumber: i, occupied: true, ...tableMap[key] });
      } else {
        tables.push({ tableNumber: i, occupied: false });
      }
    }
 
    res.json(tables);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// PUT /api/orders/:id — update order status
app.put("/api/orders/:id", async (req, res) => {
  try {
 
    const { status } = req.body;
 
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status: status },
      { new: true }
    );
 
    res.json(updatedOrder);
 
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});
// Admin Login API
app.post("/api/admin/login", (req, res) => {
 
    const { username, password } = req.body;
 
 
    // Admin credentials
    const adminUsername = "admin";
    const adminPassword = "12345";
 
 
    if (username === adminUsername && password === adminPassword) {
 
        res.json({
            success: true
        });
 
    } 
    
    else {
 
        res.json({
            success: false
        });
    }
 
});
 
// PATCH /api/orders/:id/status — update order status (Received/Preparing/Ready/Served)
app.patch("/api/orders/:id/status", (req, res) => {
  const order = orders.find(o => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: "Order not found" });
 
  const { status } = req.body;
  const valid = ["Received", "Preparing", "Ready", "Served"];
  if (!valid.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${valid.join(", ")}` });
  }
  order.status = status;
  res.json(order);
});
 
// GET /api/menu/popular — bonus automation: best-selling items
app.get("/api/menu/popular", async (req, res) => {
 
    try {
 
        const popular = await Menu.find()
            .sort({ timesOrdered: -1 })
            .limit(5);
 
        res.json(popular);
 
    } catch (err) {
 
        res.status(500).json({
            error: err.message
        });
 
    }
 
});
// Register User
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
 
console.log(req.body);
 
    const existingUser = await User.findOne({ email });
 
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }
 
    const hashedPassword = await bcrypt.hash(password, 10);
 
    const user = await User.create({
  name,
  email,
  password: hashedPassword,
  role: "customer"
});
 
    res.status(201).json({
      message: "User registered successfully"
    });
 
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
// Login User
app.post("/api/login", async (req, res) => {
 
    try {
 
        const { email, password } = req.body;
 
        console.log("Email entered:", email);
 
        const user = await User.findOne({ email });
 
        console.log("User found:", user);
 
        if (!user) {
            return res.status(400).json({
                error: "User not found"
            });
        }
 
        const match = await bcrypt.compare(password, user.password);
 
        console.log("Password Match:", match);
 
        if (!match) {
            return res.status(400).json({
                error: "Invalid Password"
            });
        }
 
        res.json({
    message: "Login Successful",
    user: {
        name: user.name,
        email: user.email,
        role: user.role
    }
});
 
    } catch (err) {
 
        console.error(err);
 
        res.status(500).json({
            error: err.message
        });
 
    }
 
});
// ---------- Save Customer Rating ----------
 
app.post("/api/rating", async (req, res) => {
 
    try {
 
        const rating = new Rating(req.body);
 
        await rating.save();
 
        res.json({
            success: true,
            message: "Rating Saved"
        });
 
    }
 
    catch(err){
 
        console.log(err);
 
        res.status(500).json({
            error:"Unable to save rating"
        });
 
    }
 
});
app.listen(PORT, () => {
  console.log(`Spice Ledger server running → http://localhost:${PORT}`);
});