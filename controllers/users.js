const User = require("../modals/users.js");
const passport = require("passport");

module.exports.signupPage = (req, res) => {
    res.render("../views/signup.ejs");
};

module.exports.postSignup = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        // Check if the user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            req.flash("error", "User with this email already exists.");
            return res.redirect("/signup");
        }

        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);

        // Login after successful registration
        req.login(registeredUser, (err) => {
            if (err) return next(err);
            req.flash("success", "Signup successful! Welcome aboard.");
            res.redirect("/listings");
        });
    } catch (error) {
        req.flash("error", error.message);  // Custom error message
        res.redirect("/signup");
    }
};

module.exports.loginPage = (req, res) => {
    res.render("../views/login.ejs");
};

module.exports.postLogin = async (req, res) => {
    try {
        // This can be customized for more specific feedback (invalid login)
        req.flash("success", "Welcome back! You are now logged in.");
        const redirectUrl = req.session.redirectUrl || "/listings";
        delete req.session.redirectUrl; // Clear redirectUrl after use
        res.redirect(redirectUrl);
    } catch (error) {
        req.flash("error", "Incorrect email or password.");
        res.redirect("/login");
    }
};

module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        req.flash("success", "You have logged out successfully!");
        res.redirect("/listings");
    });
};
