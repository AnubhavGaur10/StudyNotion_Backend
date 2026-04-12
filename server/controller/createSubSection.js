const Section = require("../models/Section");
const SubSection = require("../models/SubSection");
const { imageUploadToCloudinary } = require("../utils/imageUploader");


// create subsection
exports.createSubSection = async(req,res) => {
    try{
        // fetch data
        const {title,timeDuration,description,sectionId} = req.body;

        // fetching video file
        const video = req.files.videoFile;

        // validation
        if(!title || !timeDuration || !description ||!video)
        {
            return res.status(400).json({
                success:false,
                message:"Provide all required details"
            })
        }

        // upload video to cloudinary to get secure_url
        const uploadDetails = await imageUploadToCloudinary(video,process.env.FOLDER_NAME);

        // create new subsection
        const newSubSection = await SubSection.create({
            title:true,
            timeDuration:true,
            description:true,
            videoUrl:uploadDetails.secure_url
        });

        // update subsection id in section model

        await Section.findByIdAndUpdate(
            {_id:sectionId},
            {
                $push:{
                    subSection : newSubSection._id
                }
            },
            {new:true}
        );

        // return response

        return res.status(200).json({
            success:true,
            message:"Subsection created successfully",
            data:uploadDetails
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}