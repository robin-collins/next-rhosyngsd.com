/**
 * Contact form notification template
 * Sends contact form submissions to kennel administrators
 */

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  submittedAt: Date;
  ipAddress?: string;
}

/**
 * Generate plain text version of contact notification
 */
export function generateContactText(data: ContactFormData): string {
  const phoneSection = data.phone ? `Phone: ${data.phone}\n` : "";
  const subjectSection = data.subject
    ? `Subject: ${formatSubject(data.subject)}\n`
    : "";
  const ipSection = data.ipAddress
    ? `\nSubmitted from IP: ${data.ipAddress}`
    : "";

  return `
NEW CONTACT FORM SUBMISSION

From: ${data.name}
Email: ${data.email}
${phoneSection}${subjectSection}
Submitted: ${data.submittedAt.toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "short",
  })}

MESSAGE:
${data.message}
${ipSection}

---
To reply, respond directly to this email.
Rhosyn German Shepherds Contact System
  `.trim();
}

function formatSubject(subject: string): string {
  const subjectMap: Record<string, string> = {
    general: "General Inquiry",
    puppies: "Puppy Availability",
    stud: "Stud Service",
    other: "Other",
  };
  return subjectMap[subject] || subject;
}

/**
 * Generate HTML version of contact notification
 */
export function generateContactHtml(data: ContactFormData): string {
  const phoneRow = data.phone
    ? `
      <tr>
        <td style="padding: 10px; font-weight: 600; color: #495057; width: 120px;">Phone:</td>
        <td style="padding: 10px; color: #212529;">${escapeHtml(data.phone)}</td>
      </tr>
    `
    : "";

  const subjectRow = data.subject
    ? `
      <tr>
        <td style="padding: 10px; font-weight: 600; color: #495057; width: 120px;">Subject:</td>
        <td style="padding: 10px; color: #212529;">
          <span style="display: inline-block; padding: 4px 12px; background-color: #667eea; color: white; border-radius: 4px; font-size: 12px; font-weight: 600;">
            ${escapeHtml(formatSubject(data.subject))}
          </span>
        </td>
      </tr>
    `
    : "";

  const ipSection = data.ipAddress
    ? `
      <div style="margin-top: 20px; padding: 10px; background-color: #e9ecef; border-radius: 4px; font-size: 12px; color: #6c757d;">
        <strong>Technical Info:</strong> Submitted from IP ${data.ipAddress}
      </div>
    `
    : "";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contact Form Submission</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 700px;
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
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 6px 6px 0 0;
      margin: -40px -40px 30px -40px;
    }
    .header h1 {
      margin: 0;
      font-size: 22px;
      font-weight: 600;
    }
    .details-table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
      background-color: #f8f9fa;
      border-radius: 6px;
      overflow: hidden;
    }
    .details-table td {
      padding: 12px;
      border-bottom: 1px solid #dee2e6;
    }
    .details-table tr:last-child td {
      border-bottom: none;
    }
    .message-section {
      margin: 30px 0;
    }
    .message-label {
      font-weight: 600;
      color: #495057;
      margin-bottom: 10px;
      display: block;
    }
    .message-content {
      background-color: #f8f9fa;
      padding: 20px;
      border-radius: 6px;
      border-left: 4px solid #667eea;
      white-space: pre-wrap;
      word-wrap: break-word;
      color: #212529;
      line-height: 1.8;
    }
    .action-button {
      display: inline-block;
      background-color: #667eea;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      margin-top: 20px;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      text-align: center;
      color: #666;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>New Contact Form Submission</h1>
      <p style="margin: 5px 0 0 0; opacity: 0.9;">Rhosyn German Shepherds</p>
    </div>

    <table class="details-table">
      <tr>
        <td style="padding: 10px; font-weight: 600; color: #495057; width: 120px;">Name:</td>
        <td style="padding: 10px; color: #212529;"><strong>${escapeHtml(data.name)}</strong></td>
      </tr>
      <tr>
        <td style="padding: 10px; font-weight: 600; color: #495057;">Email:</td>
        <td style="padding: 10px; color: #212529;">
          <a href="mailto:${data.email}" style="color: #667eea; text-decoration: none;">
            ${escapeHtml(data.email)}
          </a>
        </td>
      </tr>
      ${phoneRow}
      ${subjectRow}
      <tr>
        <td style="padding: 10px; font-weight: 600; color: #495057;">Submitted:</td>
        <td style="padding: 10px; color: #212529;">
          ${data.submittedAt.toLocaleString("en-US", {
            dateStyle: "full",
            timeStyle: "short",
          })}
        </td>
      </tr>
    </table>

    <div class="message-section">
      <span class="message-label">Message:</span>
      <div class="message-content">${escapeHtml(data.message)}</div>
    </div>

    <div style="text-align: center;">
      <a href="mailto:${data.email}?subject=Re: Your inquiry to Rhosyn German Shepherds"
         class="action-button">
        Reply to ${escapeHtml(data.name)}
      </a>
    </div>

    ${ipSection}

    <div class="footer">
      <p><strong>Rhosyn German Shepherds</strong></p>
      <p>This message was sent via the contact form at rhosyngsd.com</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Email subject line for contact form notifications
 */
export function getContactSubject(name: string): string {
  return `Contact Form: Message from ${name}`;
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
