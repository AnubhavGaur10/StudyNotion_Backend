const mongoose = require("mongoose");
const mailSender = require("../utils/mailSender");

const OTPschema = new mongoose.Schema({
    email : {
        type : String,
        required : true
    },
    otp : {
        type : String,
        required : true
    },
    createdAt : {
        type : Date,
        required : true,
        default : Date.now(),
        expires : 5*60
    }

});

async function sendVerificationEmail(email,otp) {
    try{
        const mailResponse = await mailSender("Verification mail from StudyNotion",email,otp);
        console.log("Email Sent Successfully",mailResponse);
    }
    catch(err){
        console.log("Error occured while sending mail",err);
        throw err;
    }
}

OTPschema.pre("save",async function(next){
    await sendVerificationEmail(this.email,this.otp);
    next();
})

module.exports = mongoose.model("OTP" , OTPschema);