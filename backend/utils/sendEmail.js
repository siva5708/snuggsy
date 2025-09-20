import nodeMailer from 'nodemailer';

export const sendEmail = async (options) => {
    try {
        const transporter = nodeMailer.createTransport({
            service: process.env.SMTP_SERVICE,
            auth: {
                user: process.env.SMTP_MAIL,
                pass: process.env.SMTP_PASSWORD,
            },
        });

        // Verify connection config
        await transporter.verify();
        console.log("✅ Email transporter verified");

        const mailOptions = {
            from: process.env.SMTP_MAIL,
            to: options.email,
            subject: options.subject,
            text: options.message,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("✅ Email sent:", info.messageId);

    } catch (error) {
        console.error("❌ sendEmail ERROR:", error); // <--- CRITICAL LINE
        throw new Error("Failed to send email. Try again later.");
    }
};
