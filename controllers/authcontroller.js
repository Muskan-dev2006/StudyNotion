const store = require("../data/store.json")


exports.signup = function(req, res) {
    try {
        const name = req.body.name
        const email = req.body.email
        const password = req.body.password
        const role = req.body.role

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "please fill all fields" })
        }


        const existingUser = store.users.find(function(u) {
            return u.email == email
        })

        if (existingUser) {
            return res.status(400).json({ success: false, message: "user already exists with this email" })
        }

        const newUser = {
            id: "u" + (store.users.length + 1),
            name: name,
            email: email,
            password: password,  
            role: role || "Student",
            enrolledCourses: [],
            isVerified: false
        }

        store.users.push(newUser)

        res.status(201).json({
            success: true,
            message: "signup successful",
            data: newUser
        })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// login
exports.login = function(req, res) {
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

        
        res.status(200).json({
            success: true,
            message: "login successful",
            token: "jwt_token_will_be_added_in_lecture_41",
            data: user
        })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.verifyOtp = function(req, res) {
    try {
        const email = req.body.email
        const otp = req.body.otp

        if (!email || !otp) {
            return res.status(400).json({ success: false, message: "email and otp are required" })
        }

        
        res.status(200).json({
            success: true,
            message: "otp verified successfully"
        })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}


exports.forgotPassword = function(req, res) {
    try {
        const email = req.body.email

        if (!email) {
            return res.status(400).json({ success: false, message: "email is required" })
        }

        const user = store.users.find(function(u) {
            return u.email == email
        })

        if (!user) {
            return res.status(404).json({ success: false, message: "no account found with this email" })
        }

        
        res.status(200).json({
            success: true,
            message: "password reset link sent to " + email + " (nodemailer will be added in lecture 41)"
        })

    } catch(err) {
        res.status(500).json({ success: false, message: err.message })
    }
}