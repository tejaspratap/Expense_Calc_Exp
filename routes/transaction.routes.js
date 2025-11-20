const { authJwt } = require("../middleware");
const controller = require("../controllers/transaction.controller");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Origin, Content-Type, Accept"
    );
    next();
  });

  // Get Dashboard Summary
  app.get("/api/dashboard", [authJwt.verifyToken], controller.getDashboard);

  // Create a new Transaction
  app.post("/api/transactions", [authJwt.verifyToken], controller.create);

  // Retrieve all Transactions
  app.get("/api/transactions", [authJwt.verifyToken], controller.findAll);

  // Retrieve a single Transaction with id
  app.get("/api/transactions/:id", [authJwt.verifyToken], controller.findOne);

  // Update a Transaction with id
  app.put("/api/transactions/:id", [authJwt.verifyToken], controller.update);

  // Delete a Transaction with id
  app.delete("/api/transactions/:id", [authJwt.verifyToken], controller.delete);
};
