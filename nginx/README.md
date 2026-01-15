# Nginx Configuration for Rhosyn German Shepherds

This directory contains nginx configuration files for the rhosyngsd.com website.

## Files

### `rhosyngsd.conf`

Complete nginx server block configuration for production deployment, including:

- HTTP to HTTPS redirect
- SSL/TLS configuration
- Security headers
- Maintenance mode toggle (via `$maintenance_mode` variable)
- Reverse proxy to Next.js application
- Static file caching
- Health check endpoints

**Usage**: Deploy this as your main nginx configuration file.

### `maintenance.conf`

Standalone maintenance mode configuration snippet that can be included in an existing nginx configuration.

**Usage**: Include in your existing nginx config when you want modular maintenance mode control.

### `/public/maintenance.html`

Static HTML maintenance page with Rhosyn brand styling. Located in the project root's `public/` directory.

## Quick Start

### Production Deployment

1. **Copy configuration to nginx**:

   ```bash
   sudo cp rhosyngsd.conf /etc/nginx/sites-available/rhosyngsd.com
   sudo ln -s /etc/nginx/sites-available/rhosyngsd.com /etc/nginx/sites-enabled/
   ```

2. **Copy maintenance page**:

   ```bash
   sudo cp ../public/maintenance.html /usr/share/nginx/html/
   ```

3. **Test configuration**:

   ```bash
   sudo nginx -t
   ```

4. **Reload nginx**:
   ```bash
   sudo systemctl reload nginx
   ```

## Enabling Maintenance Mode

### Method 1: Using rhosyngsd.conf (Recommended)

Edit `/etc/nginx/sites-available/rhosyngsd.com` and uncomment:

```nginx
set $maintenance_mode 1;
```

Reload nginx:

```bash
sudo nginx -s reload
```

### Method 2: Using maintenance.conf snippet

In your existing nginx config, add:

```nginx
include /etc/nginx/conf.d/maintenance.conf;
```

## Disabling Maintenance Mode

Comment out the maintenance mode line:

```nginx
# set $maintenance_mode 1;
```

Reload nginx:

```bash
sudo nginx -s reload
```

## Testing

### Test maintenance page locally

```bash
# View the static page
open ../public/maintenance.html

# Or use a simple HTTP server
cd ..
python3 -m http.server 8000
# Visit: http://localhost:8000/public/maintenance.html
```

### Test nginx configuration

```bash
# Syntax check
sudo nginx -t

# Test maintenance mode is active
curl -I https://rhosyngsd.com
# Should return: HTTP/1.1 503 Service Temporarily Unavailable

# View full maintenance page
curl https://rhosyngsd.com
```

## Customization

### Update Contact Information

Edit `/usr/share/nginx/html/maintenance.html`:

- Line ~217: Change email address
- Line ~224: Change phone number

### Modify Styling

The maintenance page uses inline CSS for independence. Edit the `<style>` block in `maintenance.html` to customize:

- Colors (CSS variables in `:root`)
- Layout and spacing
- Typography
- Animations

### Change Maintenance Message

Edit the content between `<h1>` and `</h1>` tags, and the `<p>` paragraph tags.

## Configuration Notes

### Security Headers

The `rhosyngsd.conf` includes essential security headers:

- `Strict-Transport-Security` - Force HTTPS
- `X-Frame-Options` - Prevent clickjacking
- `X-Content-Type-Options` - Prevent MIME sniffing
- `X-XSS-Protection` - Enable XSS filter

### SSL/TLS Configuration

Update these paths in `rhosyngsd.conf`:

```nginx
ssl_certificate /etc/letsencrypt/live/rhosyngsd.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/rhosyngsd.com/privkey.pem;
```

### Proxy Configuration

The configuration proxies to the Docker container:

```nginx
proxy_pass http://rhosyngsd_web:3000;
```

If not using Docker, change to:

```nginx
proxy_pass http://localhost:3000;
```

## Troubleshooting

### Maintenance page not showing

1. Verify file exists:

   ```bash
   ls -la /usr/share/nginx/html/maintenance.html
   ```

2. Check nginx error logs:

   ```bash
   sudo tail -f /var/log/nginx/error.log
   ```

3. Verify maintenance mode is enabled in config:
   ```bash
   grep "maintenance_mode" /etc/nginx/sites-enabled/rhosyngsd.com
   ```

### 502 Bad Gateway

The application container may be down. Check:

```bash
docker ps | grep rhosyngsd_web
docker logs rhosyngsd_web
```

### SSL certificate errors

Renew Let's Encrypt certificates:

```bash
sudo certbot renew
sudo systemctl reload nginx
```

## Resources

- [Nginx Documentation](https://nginx.org/en/docs/)
- [Let's Encrypt](https://letsencrypt.org/)
- [Security Headers Reference](https://securityheaders.com/)
- [Docker Documentation](../DOCKER.md)
