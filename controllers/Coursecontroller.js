const store = require("../data/store.json")


exports.getAllCourses = function(req, res) {
    try {
        let result = store.courses

        
        if (req.query.category) {
            result = result.filter(function(c) {
                return c.category == req.query.category
            })
        }

        res.status(200).json({
            success: true,
            count: result.length,
            data: result
        })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.getCourseById = function(req, res) {
    try {
        const course = store.courses.find(function(c) {
            return c.id == req.params.id
        })

        if (!course) {
            return res.status(404).json({ success: false, message: "course not found" })
        }

        res.status(200).json({ success: true, data: course })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.createCourse = function(req, res) {
    try {
        const title = req.body.title
        const instructor = req.body.instructor
        const category = req.body.category
        const price = req.body.price
        const description = req.body.description

        if (!title || !instructor || !category || !price) {
            return res.status(400).json({ success: false, message: "please fill all required fields" })
        }

        const newCourse = {
            id: "c" + (store.courses.length + 1),
            title: title,
            instructor: instructor,
            category: category,
            price: price,
            description: description || "",
            sections: [],
            studentsEnrolled: [],
            ratings: [],
            rating: 0
        }

        store.courses.push(newCourse)

        res.status(201).json({ success: true, message: "course created", data: newCourse })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.updateCourse = function(req, res) {
    try {
        const index = store.courses.findIndex(function(c) {
            return c.id == req.params.id
        })

        if (index == -1) {
            return res.status(404).json({ success: false, message: "course not found" })
        }

        store.courses[index] = Object.assign(store.courses[index], req.body)

        res.status(200).json({ success: true, message: "course updated", data: store.courses[index] })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.deleteCourse = function(req, res) {
    try {
        const index = store.courses.findIndex(function(c) {
            return c.id == req.params.id
        })

        if (index == -1) {
            return res.status(404).json({ success: false, message: "course not found" })
        }

        store.courses.splice(index, 1)

        res.status(200).json({ success: true, message: "course deleted successfully" })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.rateCourse = function(req, res) {
    try {
        const course = store.courses.find(function(c) {
            return c.id == req.params.id
        })

        if (!course) {
            return res.status(404).json({ success: false, message: "course not found" })
        }

        const rating = req.body.rating

        if (!rating) {
            return res.status(400).json({ success: false, message: "rating is required" })
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, message: "rating should be between 1 and 5" })
        }

        course.ratings.push(rating)

        
        let total = 0
        for (const i = 0; i < course.ratings.length; i++) {
            total = total + course.ratings[i]
        }
        course.rating = total / course.ratings.length

        res.status(200).json({
            success: true,
            message: "rating added",
            averageRating: course.rating,
            data: course
        })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.getCourseSections = function(req, res) {
    try {
        const course = store.courses.find(function(c) {
            return c.id == req.params.id
        })

        if (!course) {
            return res.status(404).json({ success: false, message: "course not found" })
        }

        res.status(200).json({ success: true, data: course.sections })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.getSection = function(req, res) {
    try {
        const course = store.courses.find(function(c) {
            return c.id == req.params.id
        })

        if (!course) {
            return res.status(404).json({ success: false, message: "course not found" })
        }

        const section = course.sections.find(function(s) {
            return s.id == req.params.sectionId
        })

        if (!section) {
            return res.status(404).json({ success: false, message: "section not found" })
        }

        res.status(200).json({ success: true, data: section })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}