const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    name:{
        type: String,
        required: [true, "name is required"]
    },
    email: {
        type: String,
        requried: [true, "email is required"]
    },
    password:{
        type: String,
        required: [true, "Password is required"]
    },
})

const User = new mongoose.model("User", UserSchema);
module.exports = User;
