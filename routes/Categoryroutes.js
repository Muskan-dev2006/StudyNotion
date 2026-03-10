const express = require("express")
const router = express.Router()

const categoryController = require("../controllers/Categorycontroller")

router.get("/", categoryController.getAllCategories)
router.get("/:id", categoryController.getCategoryById)
router.post("/", categoryController.createCategory)
router.put("/:id", categoryController.updateCategory)
router.delete("/:id", categoryController.deleteCategory)
router.get("/:id/courses", categoryController.getCoursesByCategory)

module.exports = router