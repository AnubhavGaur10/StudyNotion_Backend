const Section = require("../models/Section");
const Course = require("../models/Course");

// create section

exports.createSection = async (req,res) => {
    try{
        // data fetch
        const {sectionName,courseId} = req.body;
        // validation
        if(!sectionName || !courseId)
        {
            return res.status(401).json({
                success:false,
                message:"Complete all fields"
            })
        }
        // create section in db

        const sectionDetail = await Section.create({sectionName});

        // update section id in course db

        const updatedCourse = await Course.findByIdAndUpdate(
            {_id : courseId},
            {
                $push:{
                    courseContent:sectionDetail._id
                }
            },
            {new:true}
        )
        .populate("courseContent")
        .exec();

        // return response

        return res.status(200).json({
            success:true,
            message:"Section created successfully",
            updatedCourse
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}

// update section

exports.updateSection = async (req,res) => {
    try{
        // fetch data
        const {sectionId,sectionName} = req.body;

        // validation

        if(!sectionId || !sectionName)
        {
            return res.status(401).json({
                success:false,
                message:"All fields required"
            })
        }

        // update in section db

        await Section.findByIdAndUpdate(
            {_id : sectionId},
            {sectionName},
            {new:true}
        )

        // return 
        return res.status(200).json({
            success:true,
            message:"Section updated successfully"
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }

}


// delete section

exports.deleteSection = async(req,res) => {
    try{
        // fetch data
        const {sectionId} = req.params;

        // validation

        if(!sectionId)
        {
            return res.status(401).json({
                success:false,
                message:"Section Id is not present"
            })
        }

        // find and delete

        await Section.findByIdAndDelete({_id : sectionId});

        // return
        return res.status(200).json({
            success:true,
            message:"Section deleted successfully"
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}