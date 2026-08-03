
let menu = [];
let categories = [];
let activeCategory = "All";
let selectedRating = 0;
let searchText = "";
let foodFilter = "All";
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
const cart = {}; // { [itemId]: qty }
 
// ---------- Elements ----------
const menuGrid = document.getElementById("menuGrid");
const categoryTabs = document.getElementById("categoryTabs");
const receiptLines = document.getElementById("receiptLines");
const receiptMeta = document.getElementById("receiptMeta");
const subtotalVal = document.getElementById("subtotalVal");
const discountRow = document.getElementById("discountRow");
const discountVal = document.getElementById("discountVal");
const taxVal = document.getElementById("taxVal");
const totalVal = document.getElementById("totalVal");
const loyaltyVal = document.getElementById("loyaltyVal");
const placeOrderBtn = document.getElementById("placeOrderBtn");
const receiptNote = document.getElementById("receiptNote");
const tableNumberInput = document.getElementById("tableNumber");
const customerNameInput = document.getElementById("customerName");
 
const ordersModalBackdrop = document.getElementById("ordersModalBackdrop");
const ordersList = document.getElementById("ordersList");
 
function rupee(value){
    if(value == null){
        return "₹0";
    }
 
    return "₹" + Number(value).toLocaleString("en-IN");
}
 
// ---------- Load menu from backend ----------
async function loadMenu(){
  try {
    const res = await fetch("/api/menu");
 
    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }
 
    const data = await res.json();
 
    if (!Array.isArray(data)) {
      throw new Error("Menu data is not in the expected format");
    }
 
    menu = data;
    categories = ["All", ...new Set(menu.map(m => m.category))];
    renderTabs();
    renderMenu();
 
  } catch (err) {
    console.error("Failed to load menu:", err);
    menuGrid.innerHTML = `<p class="receipt-empty">Menu load avvaledu. Page ni refresh cheyandi. (${err.message})</p>`;
  }
}
 
function renderTabs(){
  categoryTabs.innerHTML = "";
  categories.forEach(cat => {
    const btn = document.createElement("button");
    btn.textContent = cat;
    if (cat === activeCategory) btn.classList.add("active");
    btn.addEventListener("click", () => {
      activeCategory = cat;
      renderTabs();
      renderMenu();
    });
    categoryTabs.appendChild(btn);
  });
}
 
function renderMenu(){
 
  let items = activeCategory === "All"
    ? menu
    : menu.filter(m => m.category === activeCategory);
 
  if (searchText !== "") {
      items = items.filter(item =>
          item.name.toLowerCase().includes(searchText.toLowerCase())
      );
  }
  if (foodFilter === "Veg") {
      items = items.filter(item => item.veg === true);
  }
 
  if (foodFilter === "NonVeg") {
      items = items.filter(item => item.veg === false);
  }
 
  menuGrid.innerHTML = "";
 
  if (items.length === 0) {
    menuGrid.innerHTML = `<p class="receipt-empty">No items found.</p>`;
    return;
  }
 
  items.forEach(item => {
    const qty = cart[item.id] || 0;
    const card = document.createElement("div");
    card.className = "dish-card";
    card.innerHTML = `
      <div class="dish-top">
      ${item.timesOrdered >= 5 ? `
<div class="best-seller">
    ⭐ Best Seller
</div>
` : ""}
        <div class="dish-name-row">
  <span class="veg-dot ${item.veg ? "veg" : "nonveg"}"></span>
 
  <p class="dish-name">${item.name}</p>
 
  <span
    class="favorite-btn"
    data-id="${item.id}"
>
    ${favorites.includes(item.id) ? "❤️" : "🤍"}
</span>
</div>
        <span class="dish-price">${rupee(item.price || 0)}</span>
      </div>
      <p class="dish-desc">${item.desc}</p>
      <div class="dish-bottom">
        <div class="qty-control">
          <button data-action="dec" aria-label="Decrease quantity">−</button>
          <span class="qty-count">${qty}</span>
          <button data-action="inc" aria-label="Increase quantity">+</button>
        </div>
        <button class="add-btn ${qty > 0 ? "in-cart" : ""}" data-action="add">
          ${qty > 0 ? "In cart" : "Add"}
        </button>
      </div>
    `;
    card.querySelector('[data-action="inc"]').addEventListener("click", () => changeQty(item.id, 1));
    card.querySelector('[data-action="dec"]').addEventListener("click", () => changeQty(item.id, -1));
    card.querySelector('[data-action="add"]').addEventListener("click", () => changeQty(item.id, 1));
    card.querySelector(".favorite-btn").addEventListener("click", () => {
 
    if (favorites.includes(item.id)) {
        favorites = favorites.filter(id => id !== item.id);
    } else {
        favorites.push(item.id);
    }
 
    localStorage.setItem("favorites", JSON.stringify(favorites));
 
    renderMenu();
 
});
    menuGrid.appendChild(card);
  });
}
 
function changeQty(id, delta){
  const next = (cart[id] || 0) + delta;
  if (next <= 0) delete cart[id];
  else cart[id] = next;
  renderMenu();
  refreshBill();
}
 
// ---------- Live bill (auto-calculation) ----------
async function refreshBill(){
  const items = Object.entries(cart).map(([id, qty]) => ({ id: Number(id), qty }));
 
  if (items.length === 0){
    receiptLines.innerHTML = `<li class="receipt-empty">No items yet. Tap a dish to add it.</li>`;
    subtotalVal.textContent = rupee(0);
    discountRow.hidden = true;
    taxVal.textContent = rupee(0);
    totalVal.textContent = rupee(0);
    loyaltyVal.textContent = "0";
    placeOrderBtn.disabled = true;
    receiptMeta.textContent = "— · —";
    return;
  }
 
  try {
    const res = await fetch("/api/bill/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
 
    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }
 
    const bill = await res.json();
 
    receiptLines.innerHTML = "";
    bill.lineItems.forEach(li => {
      const el = document.createElement("li");
      el.className = "receipt-line";
      el.innerHTML = `
        <div class="line-top"><span>${li.name}</span><span>${rupee(li.lineTotal)}</span></div>
        <div class="line-sub">${li.qty} × ${rupee(li.price)}</div>
      `;
      receiptLines.appendChild(el);
    });
 
    subtotalVal.textContent = rupee(bill.subtotal);
    if (bill.discountApplied){
      discountRow.hidden = false;
      discountVal.textContent = `−${rupee(bill.discount)}`;
    } else {
      discountRow.hidden = true;
    }
    taxVal.textContent = rupee(bill.tax);
    totalVal.textContent = rupee(bill.grandTotal);
    loyaltyVal.textContent = bill.loyaltyPoints;
    placeOrderBtn.disabled = false;
 
    const table = tableNumberInput.value.trim() || "—";
    const name = customerNameInput.value.trim() || "Guest";
    receiptMeta.textContent = `Table ${table} · ${name}`;
 
  } catch (err) {
    console.error("Failed to refresh bill:", err);
    receiptNote.style.color = "#C1441E";
    receiptNote.textContent = "Bill load cheyaledu. Try again.";
  }
}
 
// ---------- Place order ----------
placeOrderBtn.addEventListener("click", async () => {
  const items = Object.entries(cart).map(([id, qty]) => ({ id: Number(id), qty }));
  if (items.length === 0) return;
 
  placeOrderBtn.disabled = true;
  placeOrderBtn.textContent = "Placing order…";
 
  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
   body: JSON.stringify({
    items,
    tableNumber: tableNumberInput.value.trim(),
    customerName: localStorage.getItem("customerName"),
    customerEmail: localStorage.getItem("customerEmail")
}),
    });
    const order = await res.json();
    if (!res.ok) throw new Error(order.error || "Could not place order");
 
await Swal.fire({
    icon: "success",
    title: "Order Placed Successfully!",
    html: `
        <b>Thank you, ${customerNameInput.value}!</b><br><br>
 
        Your order has been received successfully.<br><br>
 
        <b>Order ID:</b> #${order.id}<br>
        <b>Table:</b> ${tableNumberInput.value}<br><br>
 
        🍽️ Please wait while our chefs prepare your delicious food.<br><br>
 
        <b>Estimated Time:</b> 15–20 Minutes
    `,
    confirmButtonText: "OK",
    confirmButtonColor: "#ff6b35"
});
    receiptNote.textContent = `Order #${order.id} placed — sent to the kitchen!`;
    localStorage.setItem("lastOrderId", order.id);
localStorage.setItem("customerName", customerNameInput.value.trim());
    Object.keys(cart).forEach(k => delete cart[k]);
    renderMenu();
    await refreshBill();
  } catch (err) {
    receiptNote.style.color = "#C1441E";
    receiptNote.textContent = err.message;
  } finally {
    placeOrderBtn.textContent = "Place Order";
    setTimeout(() => { receiptNote.textContent = ""; receiptNote.style.color = "#7A9A5C"; }, 4000);
  }
});
 
tableNumberInput.addEventListener("input", refreshBill);
customerNameInput.addEventListener("input", refreshBill);
 
// ---------- Order status refresh (single listener, debug code removed) ----------
document.getElementById("refreshStatusBtn").addEventListener("click", async () => {
    const orderId = localStorage.getItem("lastOrderId");
 
    if (!orderId) {
        alert("No order found.");
        return;
    }
 
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const order = await res.json();
      document.getElementById("latestOrderStatus").textContent = order.status;
    } catch (err) {
      console.error("Failed to refresh order status:", err);
      alert("Order status fetch cheyaledu.");
    }
});
 
// ---------- Orders / Kitchen view ----------
document.getElementById("viewOrdersBtn").addEventListener("click", async () => {
  ordersModalBackdrop.hidden = false;
  try {
    const res = await fetch("/api/orders");
    if (!res.ok) throw new Error(`Server returned ${res.status}`);
    const orders = await res.json();
    ordersList.innerHTML = "";
    if (orders.length === 0){
      ordersList.innerHTML = `<p class="receipt-empty">No orders placed yet.</p>`;
      return;
    }
    orders.forEach(o => {
      const card = document.createElement("div");
      card.className = "order-card";
      card.innerHTML = `
        <div class="order-card-top">
          <span><strong>#${o.id}</strong> — ${o.customerName} (Table ${o.tableNumber || "—"})</span>
          <strong>${rupee(o.grandTotal)}</strong>
        </div>
        <small>${new Date(o.placedAt).toLocaleString("en-IN")} · ${o.lineItems.length} item(s)</small><br/>
        <select class="order-status-select" data-id="${o.id}">
          ${["Received","Preparing","Ready","Served"].map(s => `<option value="${s}" ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      `;
      card.querySelector("select").addEventListener("change", async (e) => {
        await fetch(`/api/orders/${o.id}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: e.target.value }),
        });
      });
      ordersList.appendChild(card);
    });
  } catch (err) {
    console.error("Failed to load orders:", err);
    ordersList.innerHTML = `<p class="receipt-empty">Orders load avvaledu.</p>`;
  }
});
 
document.getElementById("closeOrdersBtn").addEventListener("click", () => ordersModalBackdrop.hidden = true);
ordersModalBackdrop.addEventListener("click", (e) => { if (e.target === ordersModalBackdrop) ordersModalBackdrop.hidden = true; });
 
// ---------- Search ----------
document.getElementById("searchInput").addEventListener("input", (e) => {
    searchText = e.target.value;
    renderMenu();
});
 
// ---------- Veg / Non-Veg Filter ----------
document.getElementById("allBtn").addEventListener("click", () => {
    foodFilter = "All";
    renderMenu();
});
 
document.getElementById("vegBtn").addEventListener("click", () => {
    foodFilter = "Veg";
    renderMenu();
});
 
document.getElementById("nonVegBtn").addEventListener("click", () => {
    foodFilter = "NonVeg";
    renderMenu();
});
 
// ---------- Init ----------
loadMenu();
 
// ---------- Professional Print Bill ----------
const printBillBtn = document.getElementById("printBillBtn");
 
if (printBillBtn) {
 
    printBillBtn.addEventListener("click", () => {
 
        const customer = customerNameInput.value || "Guest";
        const table = tableNumberInput.value || "-";
        const date = new Date().toLocaleString("en-IN");
 
        let rows = "";
 
        document.querySelectorAll(".receipt-line").forEach(line => {
 
            rows += `
                <tr>
                    <td>${line.querySelector(".line-top span:first-child").innerText}</td>
                    <td style="text-align:right;">
                        ${line.querySelector(".line-top span:last-child").innerText}
                    </td>
                </tr>
            `;
 
        });
 
        const printWindow = window.open("", "_blank", "width=500,height=800");
 
        printWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
<title>Spice Ledger Bill</title>
<style>
body{
font-family:Arial,sans-serif;
padding:25px;
}
h1{
text-align:center;
margin:0;
}
h3{
text-align:center;
margin-top:5px;
color:#666;
}
table{
width:100%;
border-collapse:collapse;
margin-top:20px;
}
td{
padding:8px;
border-bottom:1px dashed #999;
}
.total{
font-weight:bold;
font-size:20px;
}
.footer{
text-align:center;
margin-top:30px;
font-size:18px;
}
</style>
</head>
<body>
<h1>SPICE LEDGER</h1>
<h3>Restaurant Receipt</h3>
<hr>
<p><b>Customer :</b> ${customer}</p>
<p><b>Table :</b> ${table}</p>
<p><b>Date :</b> ${date}</p>
<hr>
<table>
${rows}
</table>
<hr>
<table>
<tr>
<td>Subtotal</td>
<td style="text-align:right;">${subtotalVal.textContent}</td>
</tr>
<tr>
<td>GST</td>
<td style="text-align:right;">${taxVal.textContent}</td>
</tr>
<tr class="total">
<td>TOTAL</td>
<td style="text-align:right;">${totalVal.textContent}</td>
</tr>
</table>
<div class="footer">
❤️ Thank You ❤️
<br>
Visit Again!
</div>
</body>
</html>
        `);
 
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
 
        setTimeout(showRatingPopup, 1000);
        printWindow.close();
 
    });
 
}
 
function showRatingPopup(){
 
Swal.fire({
 
title:"⭐ Rate Your Experience",
 
html:`
 
<div id="starContainer" style="font-size:35px;cursor:pointer;">
 
<span onclick="setRating(1)">⭐</span>
 
<span onclick="setRating(2)">⭐</span>
 
<span onclick="setRating(3)">⭐</span>
 
<span onclick="setRating(4)">⭐</span>
 
<span onclick="setRating(5)">⭐</span>
 
</div>
 
<br>
 
<textarea id="feedback"
 
placeholder="Write your feedback..."
 
style="width:100%;height:80px;"></textarea>
 
`,
 
confirmButtonText:"Submit",
 
 
preConfirm:()=>{
 
 
let feedback = document.getElementById("feedback").value;
 
 
if(selectedRating === 0){
 
Swal.showValidationMessage(
"Please select star rating ⭐"
);
 
return false;
 
}
 
 
if(feedback.trim() === ""){
 
Swal.showValidationMessage(
"Please enter your feedback"
);
 
return false;
 
}
 
 
return {
 
rating:selectedRating,
 
feedback:feedback
 
};
 
 
}
 
 
}).then((result)=>{
 
 
if(result.isConfirmed){
 
 
console.log("Rating:", result.value.rating);
 
console.log("Feedback:", result.value.feedback);
 
 
Swal.fire({
 
icon:"success",
 
title:"Thank You ❤️",
 
text:"Thank you for your valuable feedback!"
 
});
 
 
selectedRating = 0;
 
 
}
 
 
 
});
 
 
}
 
 
 
function setRating(value){
 
selectedRating = value;
 
let stars = document.querySelectorAll("#starContainer span");
 
stars.forEach((star,index)=>{
 
if(index < value){
 
star.style.opacity = "1";
 
}
else{
 
star.style.opacity = "0.4";
 
}
 
});
 
}