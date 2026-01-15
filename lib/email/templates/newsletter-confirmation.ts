/**
 * Newsletter subscription confirmation template
 * Sends confirmation link to verify email address
 */

export interface NewsletterConfirmationData {
  confirmationUrl: string;
}

/**
 * Generate plain text version of newsletter confirmation email
 */
export function generateNewsletterConfirmationText(
  data: NewsletterConfirmationData,
): string {
  return `
Welcome to Rhosyn German Shepherds Newsletter!

Thank you for subscribing to our newsletter. Please confirm your email address by clicking the link below:

${data.confirmationUrl}

This link will expire in 24 hours.

If you did not subscribe to our newsletter, you can safely ignore this email.

---

Rhosyn German Shepherds
Breeding Excellence Since 1973
Website: https://rhosyngsd.com
  `.trim();
}

/**
 * Generate HTML version of newsletter confirmation email
 */
export function generateNewsletterConfirmationHtml(
  data: NewsletterConfirmationData,
): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirm Your Newsletter Subscription</title>
  <style>
    body {
      font-family: Montserrat, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.7;
      color: #1a1a1a;
      margin: 0;
      padding: 0;
      background-color: #fffaf0;
    }
    .email-wrapper {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #B22234 0%, #8B0000 100%);
      color: white;
      padding: 40px 30px;
      text-align: center;
      border-radius: 2px 2px 0 0;
    }
    .header h1 {
      margin: 0 0 8px 0;
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 32px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .header p {
      margin: 0;
      font-size: 14px;
      opacity: 0.9;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }
    .content {
      background-color: #ffffff;
      padding: 40px 30px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
    .content h2 {
      color: #1a1a1a;
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 24px;
      font-weight: 600;
      margin-top: 0;
      margin-bottom: 20px;
    }
    .content p {
      color: #4a4a4a;
      line-height: 1.8;
      margin: 15px 0;
    }
    .button {
      display: inline-block;
      background: linear-gradient(135deg, #B22234 0%, #8B0000 100%);
      color: white !important;
      padding: 16px 40px;
      text-decoration: none;
      border-radius: 2px;
      font-weight: 600;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin: 20px 0;
      text-align: center;
      box-shadow: 0 4px 12px rgba(178, 34, 52, 0.3);
      transition: all 0.3s ease;
    }
    .button:hover {
      box-shadow: 0 10px 40px rgba(178, 34, 52, 0.4);
      transform: translateY(-2px);
    }
    .footer {
      background-color: #0d0d0d;
      color: #F5F0EB;
      padding: 30px;
      text-align: center;
      border-radius: 0 0 2px 2px;
      font-size: 14px;
      line-height: 1.8;
    }
    .footer a {
      color: #E8505B;
      text-decoration: none;
    }
    .footer a:hover {
      text-decoration: underline;
    }
    .note {
      background-color: #FFF5F5;
      border-left: 3px solid #B22234;
      padding: 15px;
      margin: 20px 0;
      font-size: 14px;
      color: #4a4a4a;
    }
    @media only screen and (max-width: 600px) {
      .email-wrapper {
        padding: 10px;
      }
      .header, .content, .footer {
        padding: 20px;
      }
      .header h1 {
        font-size: 24px;
      }
      .button {
        display: block;
        width: 100%;
      }
    }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <div class="header">
      <h1>Rhosyn German Shepherds</h1>
      <p>Newsletter Subscription</p>
    </div>

    <div class="content">
      <h2>Welcome to Our Newsletter!</h2>

      <p>Thank you for subscribing to the Rhosyn German Shepherds newsletter. We're excited to keep you updated about our dogs, breeding program, and upcoming litters.</p>

      <p>To complete your subscription, please confirm your email address by clicking the button below:</p>

      <center>
        <a href="${data.confirmationUrl}" class="button">Confirm Subscription</a>
      </center>

      <div class="note">
        <strong>Note:</strong> This confirmation link will expire in 24 hours. If you did not subscribe to our newsletter, you can safely ignore this email.
      </div>

      <p>Once confirmed, you'll receive updates about:</p>
      <ul>
        <li>New litters and available puppies</li>
        <li>Show results and achievements</li>
        <li>Health testing and breeding updates</li>
        <li>German Shepherd news and information</li>
      </ul>
    </div>

    <div class="footer">
      <p><strong>Rhosyn German Shepherds</strong></p>
      <p>Breeding Excellence Since 1973</p>
      <p style="margin-top: 20px;">
        <a href="https://rhosyngsd.com">Visit Our Website</a>
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Get confirmation email subject line
 */
export function getNewsletterConfirmationSubject(): string {
  return "Confirm Your Rhosyn German Shepherds Newsletter Subscription";
}
