const db = require("../models");
const Transaction = db.transaction;
const Category = db.category;
const { Op } = require("sequelize");

// Create a new transaction
exports.create = async (req, res) => {
  try {
    const { amount, description, date, categoryId } = req.body;

    if (!amount || !categoryId) {
      return res.status(400).send({
        message: "Amount and categoryId are required!"
      });
    }

    // Check if category exists and belongs to user
    const category = await Category.findOne({
      where: { id: categoryId, userId: req.userId }
    });

    if (!category) {
      return res.status(404).send({
        message: "Category not found or does not belong to you!"
      });
    }

    const transaction = await Transaction.create({
      amount: amount,
      description: description || null,
      date: date || new Date(),
      userId: req.userId,
      categoryId: categoryId
    });

    res.status(201).send(transaction);
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

// Get all transactions for the logged-in user
exports.findAll = async (req, res) => {
  try {
    const { startDate, endDate, categoryId } = req.query;
    let whereClause = { userId: req.userId };

    // Filter by date range
    if (startDate && endDate) {
      whereClause.date = {
        [Op.between]: [startDate, endDate]
      };
    } else if (startDate) {
      whereClause.date = {
        [Op.gte]: startDate
      };
    } else if (endDate) {
      whereClause.date = {
        [Op.lte]: endDate
      };
    }

    // Filter by category
    if (categoryId) {
      whereClause.categoryId = categoryId;
    }

    const transactions = await Transaction.findAll({
      where: whereClause,
      include: [{
        model: Category,
        attributes: ['id', 'name', 'type']
      }],
      order: [['date', 'DESC'], ['created_at', 'DESC']]
    });

    res.status(200).send(transactions);
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

// Get a single transaction by id
exports.findOne = async (req, res) => {
  try {
    const id = req.params.id;

    const transaction = await Transaction.findOne({
      where: { id: id, userId: req.userId },
      include: [{
        model: Category,
        attributes: ['id', 'name', 'type']
      }]
    });

    if (!transaction) {
      return res.status(404).send({
        message: `Transaction with id=${id} not found.`
      });
    }

    res.status(200).send(transaction);
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

// Update a transaction
exports.update = async (req, res) => {
  try {
    const id = req.params.id;
    const { amount, description, date, categoryId } = req.body;

    const transaction = await Transaction.findOne({
      where: { id: id, userId: req.userId }
    });

    if (!transaction) {
      return res.status(404).send({
        message: `Transaction with id=${id} not found.`
      });
    }

    // If categoryId is being updated, verify it belongs to user
    if (categoryId) {
      const category = await Category.findOne({
        where: { id: categoryId, userId: req.userId }
      });

      if (!category) {
        return res.status(404).send({
          message: "Category not found or does not belong to you!"
        });
      }
    }

    await Transaction.update(
      { amount, description, date, categoryId },
      { where: { id: id, userId: req.userId } }
    );

    res.status(200).send({
      message: "Transaction updated successfully."
    });
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

// Delete a transaction
exports.delete = async (req, res) => {
  try {
    const id = req.params.id;

    const transaction = await Transaction.findOne({
      where: { id: id, userId: req.userId }
    });

    if (!transaction) {
      return res.status(404).send({
        message: `Transaction with id=${id} not found.`
      });
    }

    await Transaction.destroy({
      where: { id: id, userId: req.userId }
    });

    res.status(200).send({
      message: "Transaction deleted successfully!"
    });
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};

// Get dashboard summary
exports.getDashboard = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      where: { userId: req.userId },
      include: [{
        model: Category,
        attributes: ['type']
      }]
    });

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(transaction => {
      const amount = parseFloat(transaction.amount);
      if (transaction.category.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpense += amount;
      }
    });

    const balance = totalIncome - totalExpense;

    res.status(200).send({
      totalIncome: totalIncome.toFixed(2),
      totalExpense: totalExpense.toFixed(2),
      balance: balance.toFixed(2),
      transactionCount: transactions.length
    });
  } catch (error) {
    res.status(500).send({
      message: error.message
    });
  }
};
