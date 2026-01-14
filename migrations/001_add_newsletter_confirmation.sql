-- Migration: Add newsletter confirmation workflow
-- Date: 2026-01-14
-- Description: Add confirmation token and related fields to newsletter_subscribers table

-- Add new columns for confirmation workflow
ALTER TABLE newsletter_subscribers
ADD COLUMN IF NOT EXISTS confirmation_token VARCHAR(64),
ADD COLUMN IF NOT EXISTS confirmation_expires TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ;

-- Update default value for is_active to FALSE (require confirmation)
ALTER TABLE newsletter_subscribers
ALTER COLUMN is_active SET DEFAULT FALSE;

-- Create index for confirmation token lookups
CREATE INDEX IF NOT EXISTS idx_newsletter_confirmation
ON newsletter_subscribers(confirmation_token)
WHERE confirmation_token IS NOT NULL;

-- Update existing active subscribers to have confirmed_at timestamp
UPDATE newsletter_subscribers
SET confirmed_at = subscribed_at
WHERE is_active = TRUE AND confirmed_at IS NULL;

-- Migration complete
COMMENT ON COLUMN newsletter_subscribers.confirmation_token IS 'Token for email confirmation (null after confirmation)';
COMMENT ON COLUMN newsletter_subscribers.confirmation_expires IS 'Expiry time for confirmation token (24 hours)';
COMMENT ON COLUMN newsletter_subscribers.confirmed_at IS 'Timestamp when email was confirmed';
