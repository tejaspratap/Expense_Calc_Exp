require('dotenv').config();



console.log("Environment variables loaded:");
console.log("PORT:", process.env.PORT);
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_NAME:", process.env.DB_NAME);
console.log("DB_PORT:", process.env.DB_PORT);
console.log("---");

const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database
const db = require("./models");

// DEBUG: Check what db contains
console.log("db object:", Object.keys(db));
console.log("db.sequelize exists:", !!db.sequelize);

// Simple route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to Expense Tracker API" });
});

require("./routes/auth.routes")(app);
require("./routes/cat.routes")(app);
require("./routes/transaction.routes")(app);

// Set port
const PORT = process.env.PORT || 3000;

// Start server immediately
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});

// Sync database only if sequelize exists
if (db.sequelize) {
  db.sequelize.sync({ force: false })
    .then(() => {
      console.log("Database synced successfully.");
    })
    .catch((err) => {
      console.error("Failed to sync database:", err.message);
    });
} else {
  console.error("ERROR: db.sequelize is undefined - check models/index.js");
}
