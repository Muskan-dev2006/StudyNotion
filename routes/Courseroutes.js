const express = require("express")
const router = express.Router()

const courseController = require("../controllers/Coursecontroller")

router.get("/", courseController.getAllCourses)
router.get("/:id", courseController.getCourseById)
router.post("/", courseController.createCourse)
router.put("/:id", courseController.updateCourse)
router.delete("/:id", courseController.deleteCourse)
router.post("/:id/rate", courseController.rateCourse)
router.get("/:id/sections", courseController.getCourseSections)
router.get("/:id/sections/:sectionId", courseController.getSection)

module.exports = router