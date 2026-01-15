# Analytics Quick Start Guide

Get privacy-focused analytics running in 5 minutes.

## Step 1: Start Umami (30 seconds)

```bash
# Generate secret
export UMAMI_SECRET=$(openssl rand -hex 32)

# Add to .env
echo "UMAMI_APP_SECRET=$UMAMI_SECRET" >> .env

# Start services
docker-compose --profile analytics up -d
```

## Step 2: Configure Umami (2 minutes)

1. Open Umami (internal): Access via reverse proxy or port forward
2. Login: `admin` / `umami`
3. **Change password immediately**
4. Add website:
   - Name: `Rhosyn German Shepherds`
   - Domain: `rhosyngsd.com`
5. Copy the **Website ID**

## Step 3: Update Environment (30 seconds)

```bash
# .env
NEXT_PUBLIC_UMAMI_ENABLED=true
NEXT_PUBLIC_UMAMI_WEBSITE_ID=paste_website_id_here
```

## Step 4: Restart App (30 seconds)

```bash
docker-compose restart web
```

## Step 5: Verify (1 minute)

1. Visit your website
2. Open DevTools > Network tab
3. Look for `/analytics/script.js` (should be 200 OK)
4. Check Umami dashboard for real-time visitor

## Done!

Analytics is now tracking:

- Page views (automatic)
- Custom events (when you add them)
- Performance metrics (Web Vitals)

## Add Custom Tracking

```typescript
import { trackEvent } from "@/lib/analytics";

// In your component
trackEvent("button-click", { button: "signup" });
```

## Need Help?

- Full guide: `lib/analytics/README.md`
- Deployment: `lib/analytics/DEPLOYMENT.md`
- Examples: `lib/analytics/examples.tsx`
- Summary: `lib/analytics/SUMMARY.md`

## Quick Commands

```bash
# Check if running
docker-compose ps umami

# View logs
docker-compose logs -f umami

# Stop analytics
docker-compose --profile analytics down

# Access Umami console
docker exec -it rhosyngsd_umami sh
```

## Troubleshooting

### Script not loading?

```bash
# Check container
docker-compose ps umami

# Check logs
docker-compose logs umami | grep ERROR

# Verify env var
echo $NEXT_PUBLIC_UMAMI_WEBSITE_ID
```

### No events showing?

1. Wait 30 seconds for processing
2. Check Website ID matches
3. Verify `NEXT_PUBLIC_UMAMI_ENABLED=true`
4. Check browser console for errors

## Production Setup

Before deploying:

1. **Configure reverse proxy** to route `/analytics` to Umami
2. **Change default password** in Umami dashboard
3. **Backup database** regularly
4. **Monitor logs** for errors

See `DEPLOYMENT.md` for full production setup.
