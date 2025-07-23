
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export async function sendColdLeadEmail(to, lead) {
  const mailOptions = {
    from: process.env.SMTP_USER,
    to,
    subject: "❄️ Cold Lead Detected - Action Required",
    text: \`Lead \${lead.client_name} has been inactive for 7+ days. Current Stage: \${lead.current_stage}, Budget: ₹\${lead.budget_estimate}\`
  };

  await transporter.sendMail(mailOptions);
}
