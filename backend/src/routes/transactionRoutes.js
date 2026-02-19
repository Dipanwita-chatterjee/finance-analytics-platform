const express = require("express");
const transactionController = require("../controllers/transactionController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, transactionController.getTransactions);
router.post("/", authMiddleware, transactionController.addTransaction);
router.get("/summary", authMiddleware, transactionController.getSummary);
router.get("/analytics",authMiddleware,transactionController.getAnalytics);
router.get("/categories", authMiddleware, transactionController.getCategoryAnalytics);
router.get("/export", authMiddleware, transactionController.exportTransactions);
router.get("/prediction", authMiddleware, transactionController.getPrediction);

router.put("/:id", authMiddleware, transactionController.updateTransaction);
router.delete("/:id", authMiddleware,transactionController.deleteTransaction);

module.exports = router;
