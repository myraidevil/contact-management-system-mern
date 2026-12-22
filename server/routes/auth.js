require("dotenv").config({path: "./config/config.env"});
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken')

const router = require('express').Router();


router.post("/register", async (req,res) => {

    const {name, email, password} = req.body;
    //check all missing fields 
    if(!name || !email || !password) {
        return res.status(400).json({error: `Please enter all the required field`});
    }
        //name validation
        if(name.length > 25) { return res.status(400).json({error : `name can only be less then 25 characters `})
        }
            // email validation
    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if(!emailReg.test(email)) {return res.status(400).json({error: `Please enter a valid email adress`})};

    // validation of password 
    if(password.length < 6 ) {return res.status(400).json({error: `password must be atleast 6 characters long`})};


    try {
        const doesuseralreadyexist = await User.findOne({email});

        if(doesuseralreadyexist){
            return res.status(400).json({error: ` user with the [${email}] already exists`})
        }


        const hashedPassword = await bcrypt.hash(password, 12)
        const newUser = new User({name, email, password: hashedPassword 
        })
        // save the user 
        const result = await newUser.save();

        result._doc.password = undefined;
        return res.status(201).json({ ...result._doc });

        

    } catch (err) {
        console.log(err);
        return res.status(500).json({error : err.message});
    }
});

router.post("/login", async (req, res) => {
    const {email, password} = req.body || {};
    if (!email || !password){
        return res.status(400).json({error: `enter all required details`})
    }
            // email validation
    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if(!emailReg.test(email)) {return res.status(400).json({error: `Please enter a valid email adress`})};

    // validation of password 
    if(password.length < 6 ) {return res.status(400).json({error: `password must be atleast 6 characters long`})};


  try{

    const doesUserExists = await User.findOne({ email });

    if (!doesUserExists) {
        return res.status(400).json({error: "Invalid Email or Password"})
    }
// IF USER EXISITS 
    const doesPasswordMatch = await bcrypt.compare(password, doesUserExists.password);

    if(!doesPasswordMatch) {
        return res.status(400).json({error: "Invalid Email or Password "})
    }
    const payload = {_id: doesUserExists._id };
    const token = jwt.sign(payload, process.env.JWT_SECRET,{
        expiresIn : "1h",
    });

    return res.status(200).json({token})

  }  catch (err) {
        console.log(err);
        return res.status(500).json({error : err.message});
    }

});



module.exports = router;