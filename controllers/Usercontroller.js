const store = require("../data/store.json")

// get all users
exports.getAllUsers = function(req, res) {
    try {
        res.status(200).json({ success: true, count: store.users.length, data: store.users })
    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// get user by id
exports.getUserById = function(req, res) {
    try {
        const user = store.users.find(function(u) {
            return u.id == req.params.id
        })

        if (!user) {
            return res.status(404).json({ success: false, message: "user not found" })
        }

        res.status(200).json({ success: true, data: user })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// register user
exports.registerUser = function(req, res) {
    try {
        const name = req.body.name
        const email = req.body.email
        const password = req.body.password
        const role = req.body.role

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "name email and password are required" })
        }

        const alreadyExists = store.users.find(function(u) {
            return u.email == email
        })

        if (alreadyExists) {
            return res.status(400).json({ success: false, message: "user already exists" })
        }

        const newUser = {
            id: "u" + (store.users.length + 1),
            name: name,
            email: email,
            password: password,
            role: role || "Student",
            enrolledCourses: []
        }

        store.users.push(newUser)

        res.status(201).json({ success: true, message: "user registered", data: newUser })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// login user
exports.loginUser = function(req, res) {
    try {
        const email = req.body.email
        const password = req.body.password

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "email and password required" })
        }

        const user = store.users.find(function(u) {
            return u.email == email
        })

        if (!user) {
            return res.status(404).json({ success: false, message: "user not found" })
        }

        if (user.password != password) {
            return res.status(401).json({ success: false, message: "wrong password" })
        }

        res.status(200).json({ success: true, message: "login successful", data: user })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// update user
exports.updateUser = function(req, res) {
    try {
        const index = store.users.findIndex(function(u) {
            return u.id == req.params.id
        })

        if (index == -1) {
            return res.status(404).json({ success: false, message: "user not found" })
        }

        store.users[index] = Object.assign(store.users[index], req.body)

        res.status(200).json({ success: true, message: "user updated", data: store.users[index] })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.deleteUser = function(req, res) {
    try {
        const index = store.users.findIndex(function(u) {
            return u.id == req.params.id
        })

        if (index == -1) {
            return res.status(404).json({ success: false, message: "user not found" })
        }

        store.users.splice(index, 1)

        res.status(200).json({ success: true, message: "user deleted" })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.getEnrolledCourses = function(req, res) {
    try {
        const user = store.users.find(function(u) {
            return u.id == req.params.id
        })

        if (!user) {
            return res.status(404).json({ success: false, message: "user not found" })
        }

        const enrolledCourses = store.courses.filter(function(c) {
            return user.enrolledCourses.includes(c.id)
        })

        res.status(200).json({ success: true, data: enrolledCourses })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// get wishlist
exports.getWishlist = function(req, res) {
    try {
        const user = store.users.find(function(u) { return u.id == req.params.id })
        if (!user) return res.status(404).json({ success: false, message: "user not found" })

        const wishlist = store.courses.filter(function(c) {
            return (user.wishlist || []).includes(c.id)
        })

        res.status(200).json({ success: true, data: wishlist })
    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// add to wishlist
exports.addToWishlist = function(req, res) {
    try {
        const user = store.users.find(function(u) { return u.id == req.params.id })
        if (!user) return res.status(404).json({ success: false, message: "user not found" })

        const courseId = req.body.courseId
        if (!courseId) return res.status(400).json({ success: false, message: "courseId required" })

        if (!user.wishlist) user.wishlist = []

        if (user.wishlist.includes(courseId)) {
            return res.status(400).json({ success: false, message: "already in wishlist" })
        }

        user.wishlist.push(courseId)
        res.status(200).json({ success: true, message: "added to wishlist" })
    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// remove from wishlist
exports.removeFromWishlist = function(req, res) {
    try {
        const user = store.users.find(function(u) { return u.id == req.params.id })
        if (!user) return res.status(404).json({ success: false, message: "user not found" })

        user.wishlist = (user.wishlist || []).filter(function(id) { return id != req.params.courseId })
        res.status(200).json({ success: true, message: "removed from wishlist" })
    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// get cart
exports.getCart = function(req, res) {
    try {
        const user = store.users.find(function(u) { return u.id == req.params.id })
        if (!user) return res.status(404).json({ success: false, message: "user not found" })

        const cart = store.courses.filter(function(c) {
            return (user.cart || []).includes(c.id)
        })

        res.status(200).json({ success: true, data: cart })
    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// add to cart
exports.addToCart = function(req, res) {
    try {
        const user = store.users.find(function(u) { return u.id == req.params.id })
        if (!user) return res.status(404).json({ success: false, message: "user not found" })

        const courseId = req.body.courseId
        if (!courseId) return res.status(400).json({ success: false, message: "courseId required" })

        if (!user.cart) user.cart = []

        if (user.cart.includes(courseId)) {
            return res.status(400).json({ success: false, message: "already in cart" })
        }

        user.cart.push(courseId)
        res.status(200).json({ success: true, message: "added to cart" })
    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// remove from cart
exports.removeFromCart = function(req, res) {
    try {
        const user = store.users.find(function(u) { return u.id == req.params.id })
        if (!user) return res.status(404).json({ success: false, message: "user not found" })

        user.cart = (user.cart || []).filter(function(id) { return id != req.params.courseId })
        res.status(200).json({ success: true, message: "removed from cart" })
    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// checkout - enroll in all cart courses
exports.checkout = function(req, res) {
    try {
        const user = store.users.find(function(u) { return u.id == req.params.id })
        if (!user) return res.status(404).json({ success: false, message: "user not found" })

        const cart = user.cart || []
        if (cart.length == 0) {
            return res.status(400).json({ success: false, message: "cart is empty" })
        }

        // enroll user in all cart courses
        cart.forEach(function(courseId) {
            if (!user.enrolledCourses.includes(courseId)) {
                user.enrolledCourses.push(courseId)
            }

            // add user to course's studentsEnrolled
            const course = store.courses.find(function(c) { return c.id == courseId })
            if (course && !course.studentsEnrolled.includes(user.id)) {
                course.studentsEnrolled.push(user.id)
            }
        })

        // clear cart
        user.cart = []

        res.status(200).json({ success: true, message: "checkout successful! you are now enrolled in all courses" })
    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}