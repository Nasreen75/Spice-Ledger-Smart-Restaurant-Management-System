require("./config");
const Menu = require("./models/menu");

const menu = [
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
  { id: 15, name: "Fresh Lime Soda", desc: "Sweet, salted, or plain — served chilled", price: 50, category: "Beverages", veg: true, timesOrdered: 0 }
];

async function seed() {
  await Menu.deleteMany({});
  await Menu.insertMany(menu);
  console.log("Menu inserted successfully!");
  process.exit();
}

seed();