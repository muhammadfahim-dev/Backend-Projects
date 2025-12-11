import Mailgen from "mailgen";
import nodemailer from "nodemailer"


const sendEmail = async (options) => {
    const mailGenerator = new Mailgen({
        theme: "default",
        product: {
            name: "task app",
            link: "https://tasks.com"
        }
    })

    const emailHTML = mailGenerator.generate(options.mailgenContent)
    const emailTextual = mailGenerator.generatePlaintext(options.mailgenContent)

    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        auth: {
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS
        }
    })

    const mail = {
        from: "mail.tasks@example.com",
        to: options.email,
        subject: options.subject,
        text: emailTextual,
        html: emailHTML
    }

    try {
        await transporter.sendMail(mail)
    } catch (error) {
        console.error("Email service failed")
        console.error("Error ! ", error)
    }
}


const emailVerificationMailgenContent = (username, verificationURL) => {

    return {
        body: {
            name: username,
            intro: "welcome to our site ! we are excited to have You",
            action: {
                instructions: "for Email verification click on the following button",
                button: {
                    color: "#22BC66",
                    text: "verify Your email",
                    link: verificationURL
                }
            },
            outro: "Need Help , any questions ? just reply to this email , we'd love to help you"
        }
    }

}


const forgotPasswordMailgenContent = (username, passwordResetURL) => {

    return {
        body: {
            name: username,
            intro: "we got a request to reset your password",
            acton: {
                instructions: "for your password reset click on the following button",
                button: {
                    color: "#22BC66",
                    text: "Reset Password",
                    link: passwordResetURL
                }
            },
            outro: "Need Help , any questions ? just reply to this email , we'd love to help you"
        }
    }

}



export { emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail }