import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

/**
 * GET /api/newsletter/confirm?token=xxx
 * Confirm newsletter subscription with token
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return new NextResponse(
        generateErrorPage(
          "Invalid confirmation link. Please check your email for the correct link.",
        ),
        {
          status: 400,
          headers: { "Content-Type": "text/html" },
        },
      );
    }

    // Find subscriber with this token
    const subscribers = await query<{
      email: string;
      is_active: boolean;
      confirmation_expires: Date;
      confirmed_at: Date | null;
    }>(
      `SELECT email, is_active, confirmation_expires, confirmed_at
       FROM newsletter_subscribers
       WHERE confirmation_token = $1`,
      [token],
    );

    if (subscribers.length === 0) {
      return new NextResponse(
        generateErrorPage("Invalid or expired confirmation link."),
        {
          status: 404,
          headers: { "Content-Type": "text/html" },
        },
      );
    }

    const subscriber = subscribers[0];
    if (!subscriber) {
      return new NextResponse(
        generateErrorPage("Invalid or expired confirmation link."),
        {
          status: 404,
          headers: { "Content-Type": "text/html" },
        },
      );
    }

    // Check if already confirmed
    if (subscriber.is_active && subscriber.confirmed_at) {
      return new NextResponse(
        generateSuccessPage(
          "Already Confirmed",
          "Your email address has already been confirmed. You are subscribed to the Rhosyn German Shepherds newsletter.",
        ),
        {
          status: 200,
          headers: { "Content-Type": "text/html" },
        },
      );
    }

    // Check if token has expired
    const now = new Date();
    if (new Date(subscriber.confirmation_expires) < now) {
      return new NextResponse(
        generateErrorPage(
          "This confirmation link has expired. Please subscribe again to receive a new confirmation email.",
        ),
        {
          status: 410,
          headers: { "Content-Type": "text/html" },
        },
      );
    }

    // Update subscriber to active status
    await query(
      `UPDATE newsletter_subscribers
       SET is_active = true,
           confirmed_at = NOW(),
           confirmation_token = NULL,
           confirmation_expires = NULL
       WHERE confirmation_token = $1`,
      [token],
    );

    // Return success page
    return new NextResponse(
      generateSuccessPage(
        "Subscription Confirmed!",
        `Thank you for confirming your subscription. You'll now receive updates from Rhosyn German Shepherds at ${subscriber.email}.`,
      ),
      {
        status: 200,
        headers: { "Content-Type": "text/html" },
      },
    );
  } catch (error) {
    console.error("Newsletter confirmation error:", error);
    return new NextResponse(
      generateErrorPage(
        "An error occurred while confirming your subscription. Please try again or contact us for help.",
      ),
      {
        status: 500,
        headers: { "Content-Type": "text/html" },
      },
    );
  }
}

/**
 * Generate success confirmation page
 */
function generateSuccessPage(title: string, message: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Rhosyn German Shepherds</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600&family=Montserrat:wght@400;600&display=swap" rel="stylesheet">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif;
      line-height: 1.7;
      color: #1a1a1a;
      background-color: #fffaf0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .container {
      max-width: 600px;
      width: 100%;
      background: white;
      border-radius: 2px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #B22234 0%, #8B0000 100%);
      color: white;
      padding: 40px 30px;
      text-align: center;
    }
    .header h1 {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 32px;
      font-weight: 600;
      margin-bottom: 8px;
      letter-spacing: -0.01em;
    }
    .header p {
      font-size: 14px;
      opacity: 0.9;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }
    .content {
      padding: 40px 30px;
      text-align: center;
    }
    .success-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 20px;
      background: #228B22;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 40px;
    }
    h2 {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 28px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 15px;
    }
    p {
      color: #4a4a4a;
      line-height: 1.8;
      margin-bottom: 25px;
    }
    .button {
      display: inline-block;
      background: linear-gradient(135deg, #B22234 0%, #8B0000 100%);
      color: white;
      padding: 14px 32px;
      text-decoration: none;
      border-radius: 2px;
      font-weight: 600;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(178, 34, 52, 0.3);
    }
    .button:hover {
      box-shadow: 0 6px 20px rgba(178, 34, 52, 0.4);
      transform: translateY(-2px);
    }
    .footer {
      background: #f8f9fa;
      padding: 20px 30px;
      text-align: center;
      font-size: 14px;
      color: #6c757d;
    }
    @media (max-width: 600px) {
      .header, .content, .footer {
        padding: 25px 20px;
      }
      h2 {
        font-size: 24px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Rhosyn German Shepherds</h1>
      <p>Newsletter</p>
    </div>
    <div class="content">
      <div class="success-icon">✓</div>
      <h2>${title}</h2>
      <p>${message}</p>
      <a href="/" class="button">Visit Our Website</a>
    </div>
    <div class="footer">
      <p>Rhosyn German Shepherds - Breeding Excellence Since 1973</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Generate error page
 */
function generateErrorPage(message: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirmation Error - Rhosyn German Shepherds</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600&family=Montserrat:wght@400;600&display=swap" rel="stylesheet">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif;
      line-height: 1.7;
      color: #1a1a1a;
      background-color: #fffaf0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .container {
      max-width: 600px;
      width: 100%;
      background: white;
      border-radius: 2px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #B22234 0%, #8B0000 100%);
      color: white;
      padding: 40px 30px;
      text-align: center;
    }
    .header h1 {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 32px;
      font-weight: 600;
      margin-bottom: 8px;
      letter-spacing: -0.01em;
    }
    .header p {
      font-size: 14px;
      opacity: 0.9;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }
    .content {
      padding: 40px 30px;
      text-align: center;
    }
    .error-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 20px;
      background: #B22234;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 40px;
    }
    h2 {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 28px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 15px;
    }
    p {
      color: #4a4a4a;
      line-height: 1.8;
      margin-bottom: 25px;
    }
    .button {
      display: inline-block;
      background: linear-gradient(135deg, #B22234 0%, #8B0000 100%);
      color: white;
      padding: 14px 32px;
      text-decoration: none;
      border-radius: 2px;
      font-weight: 600;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(178, 34, 52, 0.3);
    }
    .button:hover {
      box-shadow: 0 6px 20px rgba(178, 34, 52, 0.4);
      transform: translateY(-2px);
    }
    .footer {
      background: #f8f9fa;
      padding: 20px 30px;
      text-align: center;
      font-size: 14px;
      color: #6c757d;
    }
    @media (max-width: 600px) {
      .header, .content, .footer {
        padding: 25px 20px;
      }
      h2 {
        font-size: 24px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Rhosyn German Shepherds</h1>
      <p>Newsletter</p>
    </div>
    <div class="content">
      <div class="error-icon">!</div>
      <h2>Confirmation Error</h2>
      <p>${message}</p>
      <a href="/" class="button">Return to Homepage</a>
    </div>
    <div class="footer">
      <p>Rhosyn German Shepherds - Breeding Excellence Since 1973</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}
