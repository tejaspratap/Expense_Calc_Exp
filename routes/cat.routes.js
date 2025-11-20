const { authJwt } = require("../middleware");
const controller = require("../controllers/category.controller");

console.log("authJwt:", authJwt);
console.log("authJwt.verifyToken:", authJwt.verifyToken);
console.log("controller.create:", controller.create);


module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Origin, Content-Type, Accept"
    );
    next();
  });

  // Create a new Category
  app.post("/api/categories", [authJwt.verifyToken], controller.create);

  // Retrieve all Categories
  app.get("/api/categories", [authJwt.verifyToken], controller.findAll);

  // Retrieve a single Category with id
  app.get("/api/categories/:id", [authJwt.verifyToken], controller.findOne);

  // Update a Category with id
  app.put("/api/categories/:id", [authJwt.verifyToken], controller.update);

  // Delete a Category with id
  app.delete("/api/categories/:id", [authJwt.verifyToken], controller.delete);
};
