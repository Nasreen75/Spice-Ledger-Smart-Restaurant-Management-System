

require("./config");
const bcrypt = require("bcrypt");
const User = require("./models/User");

// 🔧 Change these details before running
const adminDetails = {
  name: "Admin",
  email: "admin@spiceledger.com",
  password: "Admin@123",
};

async function createAdmin() {
  try {
    const existing = await User.findOne({ email: adminDetails.email });

    if (existing) {
      // If the user already exists, just promote it to admin
      existing.role = "admin";
      await existing.save();
      console.log("Existing user promoted to admin:", existing.email);
    } else {
      const hashedPassword = await bcrypt.hash(adminDetails.password, 10);

      const admin = await User.create({
        name: adminDetails.name,
        email: adminDetails.email,
        password: hashedPassword,
        role: "admin",
      });

      console.log("Admin user created successfully:", admin.email);
    }

    process.exit();
  } catch (err) {
    console.error("Error creating admin:", err);
    process.exit(1);
  }
}

createAdmin();