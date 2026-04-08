const mongoose = require("mongoose");
require("dotenv").config();

const dbConnect = async()=>{
    try{
        mongoose.connect(process.env.DATABASE_URL);
        console.log("DataBase connection established successfully");
    }
    catch(err){
        console.log(err);
        process.exit(1);
    }
}

module.exports = dbConnect;