const db = require("../models");
const Category = db.category;

// Create a new category
const create = async (req, res) => {
  try {
    const { name, type } = req.body;

    if (!name || !type) {
      return res.status(400).send({
        message: "Name and type are required!"
      });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).send({
        message: "Type must be either 'income' or 'expense'!"
      });
    }

    const category = await Category.create({
      name: name,
      type: type,
      userId: req.userId
    });

    res.status(201).send(category);
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

// Get all categories for the logged-in user
const findAll = async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { userId: req.userId },
      order: [['created_at', 'DESC']]
    });

    res.status(200).send(categories);
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

// Get a single category by id
const findOne = async (req, res) => {
  try {
    const id = req.params.id;

    const category = await Category.findOne({
      where: { id: id, userId: req.userId }
    });

    if (!category) {
      return res.status(404).send({
        message: `Category with id=${id} not found.`
      });
    }

    res.status(200).send(category);
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

// Update a category
const update = async (req, res) => {
  try {
    const id = req.params.id;
    const { name, type } = req.body;

    const category = await Category.findOne({
      where: { id: id, userId: req.userId }
    });

    if (!category) {
      return res.status(404).send({
        message: `Category with id=${id} not found.`
      });
    }

    await Category.update(
      { name: name, type: type },
      { where: { id: id, userId: req.userId } }
    );

    res.status(200).send({
      message: "Category updated successfully."
    });
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

// Delete a category
const deleteCategory = async (req, res) => {
  try {
    const id = req.params.id;

    const category = await Category.findOne({
      where: { id: id, userId: req.userId }
    });

    if (!category) {
      return res.status(404).send({
        message: `Category with id=${id} not found.`
      });
    }

    await Category.destroy({
      where: { id: id, userId: req.userId }
    });

    res.status(200).send({
      message: "Category deleted successfully!"
    });
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

module.exports = {
  create,
  findAll,
  findOne,
  update,
  delete: deleteCategory
};
