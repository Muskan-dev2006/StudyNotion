const store = require("../data/store")


exports.getAllCategories = function(req, res) {
    try {
        res.status(200).json({ success: true, 
            data: store.categories 
        })
    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.getCategoryById = function(req, res) {
    try {
        const category = store.categories.find(function(c) {
            return c.id == req.params.id
        })

        if (!category) {
            return res.status(404).json({ success: false, message: "category not found" })
        }

        res.status(200).json({ success: true, data: category })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.createCategory = function(req, res) {
    try {
        const name = req.body.name

        if (!name) {
            return res.status(400).json({ success: false, message: "name is required" })
        }

        const newCategory = {
            id: "cat" + (store.categories.length + 1),
            name: name
        }

        store.categories.push(newCategory)

        res.status(201).json({ success: true, message: "category created", data: newCategory })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// update category
exports.updateCategory = function(req, res) {
    try {
        const index = store.categories.findIndex(function(c) {
            return c.id == req.params.id
        })

        if (index == -1) {
            return res.status(404).json({ success: false, message: "category not found" })
        }

        store.categories[index] = Object.assign(store.categories[index], req.body)

        res.status(200).json({ success: true, data: store.categories[index] })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// delete category
exports.deleteCategory = function(req, res) {
    try {
        const index = store.categories.findIndex(function(c) {
            return c.id == req.params.id
        })

        if (index == -1) {
            return res.status(404).json({ success: false, message: "category not found" })
        }

        store.categories.splice(index, 1)

        res.status(200).json({ success: true, message: "category deleted" })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// get all courses under a category
exports.getCoursesByCategory = function(req, res) {
    try {
        const category = store.categories.find(function(c) {
            return c.id == req.params.id
        })

        if (!category) {
            return res.status(404).json({ success: false, message: "category not found" })
        }

        const courses = store.courses.filter(function(c) {
            return c.category == req.params.id
        })

        res.status(200).json({ success: true, count: courses.length, data: courses })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}