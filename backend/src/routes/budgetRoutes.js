const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const budgetController = require("../controllers/budgetController");

router.use(authMiddleware);

router.post("/", budgetController.setBudget);
router.get("/", budgetController.getBudgets);

module.exports = router;
