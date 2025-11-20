const jwt = require("jsonwebtoken");

// Middleware to check and verify JWT token from the 'Authorization' header
const verifyToken = (req, res, next) => {
  // Get token from "Authorization: Bearer <token>" header
  let token = req.headers["x-access-token"];
  if (!token && req.headers.authorization) {
    // If not present in x-access-token, try standard Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7, authHeader.length); // Remove 'Bearer ' prefix
    }
  }

  if (!token) {
    return res.status(403).send({ message: "No token provided!" });
  }

  // Verify the token
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: "Unauthorized! Invalid token." });
    }
    req.userId = decoded.id; // You can use this in controllers to identify the logged in user
    next();
  });
};

module.exports = { verifyToken };
