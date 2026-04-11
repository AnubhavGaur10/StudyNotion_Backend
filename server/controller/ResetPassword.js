const User = require("../models/User");
const mailSender = require("../utils/mailSender");
require("dotenv").config();
const bcrypt = require("bcrypt");


// Reset Password Token

exports.resetPasswordToken = async(req,res) => {
    try{
        // get email from req body
        const {email} = req.body;
        const user = await User.findOne({email});

        if(!user)
        {
            return res.status(401).json({
                success : false,
                message : "Invali Email"
            })
        }

        // generate token
        const token = crypto.randomUUID();

        // update user by adding token and expire time

        await User.findOneAndUpdate({email},{
            token,
            resetPasswordExpires : Date.now() + 5*60*1000
        },{ new: true });

        // create url
        const url = `http://localhost:3000/update_password/${token}`;

        // send mail to the user

        await mailSender(email,"Password Reset link" , url);

        // return response

        return res.status(200).json({
            success:true,
            message:"Password Reset link sent successfully over mail"
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}


// Reset Password

exports.resetPassword = async (req,res) => {
    try{
        // data fetch
        const {password,confirmPassword,token} = req.body;

        // validation

        if(password !== confirmPassword)
        {
            return res.status(401).json({
                success:false,
                message:"Password not matching"
            })
        }

        // get user details from db using token

        const user = await User.findOne({token});

        // if token not found

        if(!user)
        {
            return res.status(401).json({
                success:false,
                message:"User does not exist"
            })
        }

        // check if token time is expired or not

        if(user.resetPasswordExpires < Date.now())
        {
            return res.status(401).json({
                success:false,
                message:"Request timed out, try again"
            })
        }

        // Hash the password
        const hashPassword = await bcrypt.hash(password,10);

        // update password in db for the user
        await User.findOneAndUpdate({token},
                                    {password:hashPassword},
                                    {new:true}
        )
        
        // return your response

        return res.status(200).json({
            success:true,
            message:"Password reset successfully"
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }

}

