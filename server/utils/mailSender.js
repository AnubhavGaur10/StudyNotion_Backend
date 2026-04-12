// This is the setup for the nodemailer(will use this in pre middleware)

const nodemailer = require("nodemailer");
require("dotenv").config();

const mailSender = async(email,title,body) => {
    try{
        let transporter = nodemailer.createTransport({
            service:"gmail",
            auth:{
                user:process.env.MAIL_USER,
                pass:process.env.MAIL_PASS
            }
        });

        let info = await transporter.sendMail({
            from:"Team StudyNotion",
            to:`${email}`,
            subject:title,
            html:body
        })

        console.log(info);
    }
    catch(err){
        console.log("Mail was not sent due to some error",err)
    }
}

module.exports = mailSender;