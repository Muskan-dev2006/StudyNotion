const express = require("express")
const router = express.Router()

const userController = require("../controllers/Usercontroller")

router.get("/", userController.getAllUsers)
router.get("/:id", userController.getUserById)
router.post("/register", userController.registerUser)
router.post("/login", userController.loginUser)
router.put("/:id", userController.updateUser)
router.delete("/:id", userController.deleteUser)
router.get("/:id/enrolled-courses", userController.getEnrolledCourses)

// wishlist
router.get("/:id/wishlist", userController.getWishlist)
router.post("/:id/wishlist", userController.addToWishlist)
router.delete("/:id/wishlist/:courseId", userController.removeFromWishlist)

// cart
router.get("/:id/cart", userController.getCart)
router.post("/:id/cart", userController.addToCart)
router.delete("/:id/cart/:courseId", userController.removeFromCart)
router.post("/:id/cart/checkout", userController.checkout)

module.exports = router