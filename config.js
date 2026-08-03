require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]); // Google DNS వాడమని Node కి చెప్పడం

const mongoose = require("mongoose");

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB connected successfully →", process.env.MONGO_URI);
})
.catch((err) => {
    console.log("MongoDB connection failed");
    console.log(err);
});