const dbConfig = require("../config/db.config.js");
const Sequelize = require("sequelize");

console.log("DB Config loaded:", {
  host: dbConfig.HOST,
  user: dbConfig.USER,
  database: dbConfig.DB,
  port: dbConfig.PORT
});

let sequelize;
try {
  sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
    host: dbConfig.HOST,
    port: dbConfig.PORT,
    dialect: dbConfig.dialect,
    pool: {
      max: dbConfig.pool.max,
      min: dbConfig.pool.min,
      acquire: dbConfig.pool.acquire,
      idle: dbConfig.pool.idle
    },
    logging: false
  });
  console.log("Sequelize instance created successfully");
} catch (error) {
  console.error("Error creating Sequelize instance:", error.message);
  process.exit(1);
}

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Load models with error handling
try {
  db.user = require("./user.model.js")(sequelize, Sequelize);
  console.log("User model loaded");
} catch (error) {
  console.error("Error loading user model:", error.message);
}

try {
  db.category = require("./category.model.js")(sequelize, Sequelize);
  console.log("Category model loaded");
} catch (error) {
  console.error("Error loading category model:", error.message);
}

try {
  db.transaction = require("./transaction.model.js")(sequelize, Sequelize);
  console.log("Transaction model loaded");
} catch (error) {
  console.error("Error loading transaction model:", error.message);
}

// Associations
if (db.user && db.category && db.transaction) {
  db.user.hasMany(db.category, { foreignKey: 'userId', onDelete: 'CASCADE' });
  db.category.belongsTo(db.user, { foreignKey: 'userId' });

  db.user.hasMany(db.transaction, { foreignKey: 'userId', onDelete: 'CASCADE' });
  db.transaction.belongsTo(db.user, { foreignKey: 'userId' });

  db.category.hasMany(db.transaction, { foreignKey: 'categoryId', onDelete: 'CASCADE' });
  db.transaction.belongsTo(db.category, { foreignKey: 'categoryId' });
  
  console.log("Model associations created");
}

console.log("Exporting db with keys:", Object.keys(db));

module.exports = db;
