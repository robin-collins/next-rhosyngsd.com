/**
 * Email verification code template
 * Sends a 6-digit verification code to users for contact form validation
 */

export interface VerificationEmailData {
  code: string;
  expiryMinutes: number;
}

/**
 * Generate plain text version of verification email
 */
export function generateVerificationText(data: VerificationEmailData): string {
  return `
Rhosyn German Shepherds - Email Verification

Your verification code is: ${data.code}

This code will expire in ${data.expiryMinutes} minutes.

Please enter this code on the website to complete your contact form submission.

If you did not request this code, please ignore this email.

---
Rhosyn German Shepherds
Website: https://rhosyngsd.com
  `.trim();
}

/**
 * Generate HTML version of verification email
 */
export function generateVerificationHtml(data: VerificationEmailData): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Email Verification</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 40px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 2px solid #e0e0e0;
    }
    .header h1 {
      color: #2c3e50;
      margin: 0;
      font-size: 24px;
    }
    .code-container {
      background-color: #f8f9fa;
      border: 2px solid #007bff;
      border-radius: 6px;
      padding: 30px;
      text-align: center;
      margin: 30px 0;
    }
    .code {
      font-size: 36px;
      font-weight: bold;
      letter-spacing: 8px;
      color: #007bff;
      font-family: 'Courier New', monospace;
    }
    .message {
      text-align: center;
      color: #666;
      margin: 20px 0;
    }
    .expiry {
      color: #dc3545;
      font-weight: 600;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      text-align: center;
      color: #666;
      font-size: 14px;
    }
    .footer a {
      color: #007bff;
      text-decoration: none;
    }
    .security-note {
      background-color: #fff3cd;
      border: 1px solid #ffc107;
      border-radius: 4px;
      padding: 15px;
      margin-top: 20px;
      font-size: 14px;
      color: #856404;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Rhosyn German Shepherds</h1>
      <p style="margin: 5px 0 0 0; color: #666;">Email Verification</p>
    </div>

    <p class="message">
      To complete your contact form submission, please use the verification code below:
    </p>

    <div class="code-container">
      <div class="code">${data.code}</div>
    </div>

    <p class="message">
      This code will expire in <span class="expiry">${data.expiryMinutes} minutes</span>.
    </p>

    <div class="security-note">
      <strong>Security Notice:</strong> If you did not request this verification code,
      please ignore this email. Your information is safe.
    </div>

    <div class="footer">
      <p><strong>Rhosyn German Shepherds</strong></p>
      <p>Website: <a href="https://rhosyngsd.com">rhosyngsd.com</a></p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Email subject line for verification emails
 */
export function getVerificationSubject(): string {
  return "Rhosyn German Shepherds - Email Verification Code";
}
