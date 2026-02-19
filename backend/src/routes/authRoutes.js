const express = require("express");
const authController = require("../controllers/authController");
const authmiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", authController.registerUser);
router.post("/login",authController.loginUser);
router.get("/logout",authController.logoutUser)
router.get("/me", authmiddleware, authController.getMe);
//temp


module.exports = router;
