require("dotenv").config();
const { sendMail } = require("./utils/mailer");

sendMail({
    to: "your-own-email@gmail.com",
    subject: "Nodemailer Test",
    html: "<h1>It works!</h1>",
}).then(result => {
    console.log("Result:", result);
    process.exit();
});