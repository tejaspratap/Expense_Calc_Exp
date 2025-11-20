const db = require("../models");
const config = require("../config/auth.config");
const User = db.user;

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).send({
        message: "Username, email, and password are required!"
      });
    }

    // Save User to Database
    const user = await User.create({
      username: username,
      email: email,
      password: bcrypt.hashSync(password, 8)
    });

    res.status(201).send({
      message: "User registered successfully!",
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

const signin = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).send({
        message: "Username and password are required!"
      });
    }

    const user = await User.findOne({
      where: {
        username: username
      }
    });

    if (!user) {
      return res.status(404).send({ message: "User Not found." });
    }

    const passwordIsValid = bcrypt.compareSync(password, user.password);

    if (!passwordIsValid) {
      return res.status(401).send({
        accessToken: null,
        message: "Invalid Password!"
      });
    }

    const token = jwt.sign({ id: user.id }, config.secret, {
      expiresIn: config.jwtExpiration
    });

    res.status(200).send({
      id: user.id,
      username: user.username,
      email: user.email,
      accessToken: token
    });
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};
module.exports = {signup, signin};