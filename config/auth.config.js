module.exports = {
  secret: process.env.JWT_SECRET || "supersecret1234",
  jwtExpiration: parseInt(process.env.JWT_EXPIRATION) || 86400 // 24 hours
};
