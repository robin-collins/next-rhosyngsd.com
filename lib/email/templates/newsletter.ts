/**
 * Newsletter template
 * Sends newsletters to subscribed users
 */

export interface NewsletterData {
  subject: string;
  preheader?: string;
  content: string;
  unsubscribeUrl: string;
}

/**
 * Generate plain text version of newsletter
 */
export function generateNewsletterText(data: NewsletterData): string {
  return `
${data.subject}

${data.content}

---

To unsubscribe from future newsletters, visit:
${data.unsubscribeUrl}

Rhosyn German Shepherds
Website: https://rhosyngsd.com
  `.trim();
}

/**
 * Generate HTML version of newsletter
 */
export function generateNewsletterHtml(data: NewsletterData): string {
  const preheaderSection = data.preheader
    ? `
    <div style="display: none; max-height: 0; overflow: hidden; font-size: 1px; line-height: 1px; color: transparent;">
      ${escapeHtml(data.preheader)}
    </div>
  `
    : "";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(data.subject)}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      margin: 0;
      padding: 0;
      background-color: #f5f5f5;
    }
    .email-wrapper {
      max-width: 680px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px 30px;
      text-align: center;
      border-radius: 8px 8px 0 0;
    }
    .header h1 {
      margin: 0 0 10px 0;
      font-size: 28px;
      font-weight: 700;
    }
    .header p {
      margin: 0;
      font-size: 14px;
      opacity: 0.9;
    }
    .content {
      background-color: #ffffff;
      padding: 40px 30px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    .content h2 {
      color: #2c3e50;
      font-size: 24px;
      margin-top: 0;
      margin-bottom: 20px;
    }
    .content h3 {
      color: #495057;
      font-size: 20px;
      margin-top: 30px;
      margin-bottom: 15px;
    }
    .content p {
      color: #495057;
      line-height: 1.8;
      margin: 15px 0;
    }
    .content a {
      color: #667eea;
      text-decoration: none;
      font-weight: 600;
    }
    .content a:hover {
      text-decoration: underline;
    }
    .content img {
      max-width: 100%;
      height: auto;
      border-radius: 6px;
      margin: 20px 0;
    }
    .button {
      display: inline-block;
      background-color: #667eea;
      color: white !important;
      padding: 14px 36px;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      margin: 20px 0;
      text-align: center;
    }
    .footer {
      background-color: #f8f9fa;
      padding: 30px;
      text-align: center;
      border-radius: 0 0 8px 8px;
      color: #6c757d;
      font-size: 14px;
      line-height: 1.8;
    }
    .footer a {
      color: #6c757d;
      text-decoration: underline;
    }
    .social-links {
      margin: 20px 0;
    }
    .social-links a {
      display: inline-block;
      margin: 0 10px;
      color: #6c757d;
      text-decoration: none;
    }
    .unsubscribe {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #dee2e6;
      font-size: 12px;
      color: #adb5bd;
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
    }
  </style>
</head>
<body>
  ${preheaderSection}

  <div class="email-wrapper">
    <div class="header">
      <h1>Rhosyn German Shepherds</h1>
      <p>Newsletter</p>
    </div>

    <div class="content">
      ${data.content}
    </div>

    <div class="footer">
      <p><strong>Rhosyn German Shepherds</strong></p>
      <p>Breeding Excellence Since 1973</p>

      <div class="social-links">
        <a href="https://rhosyngsd.com">Visit Website</a>
      </div>

      <div class="unsubscribe">
        <p>
          You are receiving this email because you subscribed to the Rhosyn German Shepherds newsletter.
        </p>
        <p>
          <a href="${data.unsubscribeUrl}">Unsubscribe from future emails</a>
        </p>
      </div>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Helper function to escape HTML special characters
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (char) => map[char] || char);
}
