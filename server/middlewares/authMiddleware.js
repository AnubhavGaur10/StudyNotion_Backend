const jwt = require("jsonwebtoken");
require("dotenv").config();
const User = require("../models/User");

exports.auth = async(req,res,next) => {
    try{
        // extract token
        const token = req.body.token  
                    || req.cookie.token 
                    || req.header("Authorisation").replace("Bearer ","");
        
        if(!token)
        {
            return res.status(401).json({
                success : false,
                message:"User need to login first"
            })
        }
        try{
            const decode = await jwt.verify(token,process.env.JWT_SECRET);
            console.log(decode);
            req.user = decode;
        }
        catch(err){
            return res.status(500).json({
                success:false,
                message:"Token is invalid"
            })
        }
        next();
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}

// student middleware

exports.isStudent = async (req,res,next) => {
    try{       
        if(req.user,accountType !== "Student"){
        return res.status(401).json({
            success:false,
            message:"This is protected route for students only"
        })
        }
        next();
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}

// instructor middleware

exports.isInstructor = async (req,res,next) => {
    try{       
        if(req.user,accountType !== "Instructor"){
        return res.status(401).json({
            success:false,
            message:"This is protected route for instructor only" 
        })
        }
        next();
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}

// admin middleware

exports.isAdmin = async (req,res,next) => {
    try{       
        if(req.user,accountType !== "Admin"){
        return res.status(401).json({
            success:false,
            message:"This is protected route for admin only"
        })
        }
        next();
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}