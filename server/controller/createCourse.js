const Course = require("../models/Course");
const Tag = require("../models/Tag");
const User = require("../models/User");
const {imageUploadToCloudinary} = require("../utils/imageUploader");

// create course

exports.createCourse = async (req,res) => {
    try{
        // fetch data
        const {courseName,courseDescription,whatYouWillLearn,price,thumbnail,tags} = req.body;

        // fetch thumbnail media file

        const {thumbnailImage} = req.files.thumbnailImage;

        // validation
        if(!courseName || !courseDescription || !whatYouWillLearn || !price || !thumbnail
            || !tags || !thumbnailImage
        )
        {
            return res.status(401).json({
                success:false,
                message:"Complete all fields"
            })
        }

        // Get instructor id in order to put that in course schema

        const instructorDetail = await User.findById(req.user.id);
        // ye flow dekhna hai ki ye req mein kahan se aa ja rha hai user id

        if(!instructorDetail)
        {
            return res.status(401).json({
                success:false,
                message:"Instructor not found try again after loggong in"
            })
        }

        // check if given tag is valid or not

        const tagDetail = await Tag.findById(tag);
        if(!tagDetail)
        {
            return res.status(401).json({
                success:false,
                message:"Tag not found(Invalid Tag Given)"
            })
        }

        // upload thumbnail image to cloudinary

        const thumbnailImageUpload = await imageUploadToCloudinary(thumbnailImage,process.env.FOLDER_NAME);

        // create entry for the new course

        const newCourse = await Course.create({
            courseName,
            courseDescription,
            instructor:instructorDetail._id,
            whatYouWillLearn,
            price,
            thumbnail,
            image:secure_url,
            tags
        })

        // Update the user -> in this case user is instructor->So we have to update the 
        // list of user with this course
        await User.findByIdAndUpdate(
            {_id : instructorDetail._id},
            {
                $push:{
                    courses : newCourse._id
                }
            }
        );

        // same we have to upate in tags also

        await Tag.findByIdAndUpdate(
            {_id:tag},
            {
                $push:{
                    courses : newCourse._id
                }
            }
        );

        // return response

        return res.status(200).json({
            success:true,
            message:"Course created successfully",
            newCourse
        });

    }
    catch(err){
        console.log(err.message);
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}



// get all courses

exports.fetchAllCourses = async(req,res) => {
    try{
        // we dont have to fetch in this
        const allCourses = await Course.find(
            {},
            {
                courseName:true,
                courseDescription:true,
                instructor:true,
                whatYouWillLearn:true,
                price:true,
                tags: true,
                thumbnail:true,
                image:true
            }
        ) 
        .populate("instructor")
        .populate("tags")
        .exec(); 

        return res.status(200).json({
        success: true,
        message:"All courses fetched successfully",
        data: allCourses
        });
    }
    catch(err){
        console.log(err.message);
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}