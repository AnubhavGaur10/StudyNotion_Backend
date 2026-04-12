const { hash } = require("bcrypt");
const OTP = require("../models/OTP");
const Profile = require("../models/Profile");
const User = require("../models/User");
const otpGenerator = require("otp-generator")
const bcrypt = require("bcrypt");
require("dotenv").config();
const jwt = require("jsonwebtoken");

// send otp

exports.sendOtp = async(req,res)=>{
    try{
        const {email} = req.body;

        // checking if user already ecist or not

        const checkUser = await User.findOne({email:email});

        if(checkUser)
        {
            return res.status(400).json({
                success :false,
                message : "User Already Exist"
            })
        }

        // Now Generating otp
        let generatedOtp = otpGenerator.generate(6,{
            lowerCaseAlphabets:false,
            upperCaseAlphabets:false,
            specialChars:false
        })

        let check_Unique_Otp = await OTP.findOne({otp:generatedOtp});

        while(check_Unique_Otp)
        {
                generatedOtp = otpGenerator.generate(6,{
                lowerCaseAlphabets:false,
                upperCaseAlphabets:false,
                specialChars:false
            })
            check_Unique_Otp = await OTP.findOne({otp:generatedOtp});
        }

        const final_otp = await OTP.create({
            email:email,
            otp:generatedOtp
        })

        return res.status(200).json({
            success:true,
            message:"OTP sent successfully"
        })
    }
    catch(err){
        console.log(err);
        return res.status(500).json({
            success:false,
            message:"Something went wrong in sending OTP for verification over mail"
        });
    }
}

// signin

exports.signup = async(req,res) => {
    try{
            const{
            email,
            firstName,
            lastName,
            password,
            confirmPassword,
            accountType,
            contactNumber,
            otp
        } = req.body;

        // validation

        if(!firstName || !lastName || !email || ! password || !confirmPassword || !otp)
        {
            return res.status(403).json({
                success:false,
                message:"All fields are required"
            })
        }

        if(password !== confirmPassword)
        {
            return res.status(402).json({
                success:false,
                message:"Password not match"
            })
        }

        const existingUser = await User.findOne({email});

        if(existingUser)
        {
            return res.status(400).json({
                    success :false,
                    message : "User Already Exist"
                })
        }

        const recentOtp = await OTP.findOne({email}).sort({createdAt:-1}).limit(1);
        if(recentOtp.otp.length == 0)
        {
            return res.status(400).json({
                success:false,
                message:"OTP not found"
            })
        }

        if(recentOtp.otp !== otp)
        {
            return res.status(400).json({
                success:false,
                message:"OTP mismatch"
            })
        }

        const hashedPassword = await bcrypt.hash(password,10);

        const profileDetails = await Profile.create({
            gender:null,
            dateOfBirth:null,
            about:null,
            contactNumber:null
        })

        await User.create({
            firstName,
            lastName,
            email,
            contactNumber,
            password:hashedPassword,
            accountType,
            additionalDetails:profileDetails._id,
            image:`https://api.dicebear.com/7.x/initials/svg?seed=${firstName}%20${lastName}`
        })

        return res.status(200).json({
            success:true,
            message:"User registered successfully"
        })
    }
    catch(err){
        console.log(err);
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }

}



// login

exports.login = async(req,res) =>{
    try{
        const {email,password} = req.body;

        if(!email || !password){
            return res.status(401).json({
                success:false,
                message:"Fill all the required fields"
            })
        }

        const user = await User.findOne({email}).populate("additionalDetails");

        if(!user)
        {
            return res.status(401).json({
                success:false,
                message:"User not found, please signup first"
            })
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch)
        {
            return res.status(401).json({
                success:false,
                message:"Password mismatch"
            })
        }

        const payload = {
            email:user.email,
            id:user._id,
            accountType : user.accountType
        }

        const token = jwt.sign(payload,process.env.JWT_SECRET,{
            expiresIn:"2h"
        })
        const userObj = user.toObject();
        userObj.token = token;
        userObj.password = undefined;

        const option = {
            httpOnly: true,
            maxAge: 3 * 24 * 60 * 60 * 1000, // 3 days in ms
            secure: true,        // HTTPS pe hi send hogi (production)
            sameSite: "strict"   // CSRF protection
        }

        return res.cookie("token",token,option).status(200).json({
            success:true,
            message:"User logged in successfully",
            token,
            user : userObj
        })
    }
    catch(err){
        console.log(err.message);
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }

}

// chanhe password