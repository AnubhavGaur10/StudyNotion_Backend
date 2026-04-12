const Tag = require("../models/Tag");

// Create tag 

exports.createTag = async (req,res) => {
    try{
        // Fetch data from req body
        const {name,description} = req.body;

        // validate 
        if(!name || !description)
        {
            return res.status(401).json({
                success:false,
                message:"Incomplete Data Provided"
            })
        }
        // make db call and create the tag

        const tagDetails = await Tag.create({
            name,
            description
        })
        // return 

        return res.status(200).json({
            success:true,
            message:"Tag created successfully"
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }
}

// Get all tags

exports.getAllTags = async(req,res)=>{
    try{
        const allTags = await Tag.find({},{
            name:true,
            description:true
        })

        return res.status(200),json({
            success:true,
            message:"All tags fetched successfullt",
            allTags
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:err.message
        })
    }


}