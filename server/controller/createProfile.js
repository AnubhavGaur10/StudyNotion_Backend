const Profile = require("../models/Profile");
const User = require("../models/User");


exports.createProfile = async(req,res) => {
    try{
        // fetch Data
        const{gender,dateOfBirth = "",about = "",contactNumber} = req.body;
        // get user id
        const id = req.user.id;

        // validate
        if(!gender || !contactNumber)
        {
            return res.status(400).json({
                success:false,
                message:"Provide required field details"
            })
        }

        // finding the profile
        const userInfo = await User.findById({_id : id});
        const profileId = userInfo.additionalDetails;
        const profileInfo = await Profile.findById(profileId);

        // update in the profile
        if(dateOfBirth)
        {
            profileInfo.dateOfBirth = dateOfBirth
        }
        if(about)
        {
            profileInfo.about = about
        }
        profileInfo.gender = gender;
        profileInfo.contactNumber = contactNumber
        await profileInfo.save();

        // return response
        return res.status(200).json({
            success:true,
            message:"Profile updated successfully"
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}

// delete account

exports.deleteAccount = async(req,res) => {
    try{
        const {id} = req.user;
        // validation
        const userInfo = await User.findById({id});
        if(!userInfo)
        {
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }
        // delete profile first
        await Profile.findByIdAndDelete({_id:userInfo.additionalDetails});

        // delete user
        await User.findByIdAndDelete({id});

        // return response
        return res.status(200).json({
            success:true,
            message:"User deleted successfully"
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}