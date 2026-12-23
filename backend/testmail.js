require("dotenv").config();
const { sendMail } = require("./utils/mailer");

if (!process.env.TEST_MAIL_TO) {
    console.error("Set TEST_MAIL_TO to a test inbox first.");
    process.exitCode = 1;
} else {
    sendMail({ to: process.env.TEST_MAIL_TO, subject: "Mail check", text: "SMTP test" })
        .then(({ skipped }) => {
            console.log(skipped ? "Mail skipped" : "Mail accepted");
            if (skipped) process.exitCode = 1;
        });
}
