# Security & Deployment Notes

This is a static website. There is no database, no server-side code, and no user accounts — which eliminates most of the traditional attack surface (SQL injection, auth bypass, session hijacking, etc.).

What remains is **hosting hygiene** and **client-side hardening**. This doc covers both.

---

## 1. What's already hardened in the code

| Control                                      | Where                                           |
| -------------------------------------------- | ----------------------------------------------- |
| Content Security Policy (meta)               | `index.html` `<meta http-equiv="...">`          |
| Referrer Policy                              | `index.html` `<meta name="referrer">`           |
| `rel="noopener noreferrer"` on external tabs | all `target="_blank"` links                     |
| No inline event handlers                     | `onerror` replaced with JS listener             |
| No inline styles                             | all inline `style=""` moved to CSS              |
| Form submits only via `mailto:`              | no backend exists, so nothing to exploit        |
| Telephone auto-detection disabled            | `<meta name="format-detection">`                |
| `prefers-reduced-motion` respected           | animations disabled for users who opt out       |

---

## 2. Before you host — checklist

1. **Swap in a real license number.** The placeholder `#13VH12345678` is in `index.html` (hero trust badge) and `footer`.
2. **Replace the founder photo.** Save your actual headshot to `Photos/founder.jpg`. The fallback placeholder will show if the file is missing.
3. **Optimize photos.** The before/after JPEGs are 3–7 MB each. Resize to ≤1600 px wide and ~80% JPEG quality — your pages will load ~10× faster. Tools: [Squoosh](https://squoosh.app), `cwebp`, or Photoshop "Save for Web". Convert to `.webp` if you want smaller still.
4. **Strip EXIF metadata** from all Photos/ images — otherwise your iPhone GPS coordinates ship with the site. Tools: `exiftool -all= *.jpg` on the command line, or the "Remove Properties" option in Windows File Explorer (right-click → Properties → Details → Remove Properties and Personal Information).
5. **Decide on a domain** and get an SSL certificate (free via [Let's Encrypt](https://letsencrypt.org/) / most hosts handle this for you).

---

## 3. Hosting options, ranked by simplicity

### Easiest — managed static hosts (recommended)
- **Netlify, Cloudflare Pages, Vercel, GitHub Pages** — free tier is fine. They handle HTTPS, CDN, and DDoS protection for you. Drop in the `_headers` file (already included) and you get the full security header set.

### Medium — VPS with a reverse proxy
- Run **Nginx** or **Caddy** on a Linux VPS (DigitalOcean, Linode, Hetzner).
- Use the included `nginx.conf.sample` as a template.
- Use `certbot` for free Let's Encrypt certificates.
- Enable the host firewall (`ufw`) and fail2ban.

### Hardest — self-hosting on your own computer
**Strongly discouraged for production.** Exposing a home IP means:
- Your residential IP becomes public and is permanently indexed on Shodan/Censys.
- Your ISP may prohibit inbound port 80/443 on consumer plans (check ToS).
- You now need to maintain OS patches, firewall rules, and uptime.
- A DDoS against the site can knock your whole house offline.

If you still want to self-host:
- Put the machine in a DMZ or isolated VLAN. Do NOT share a network with personal devices.
- Use a reverse proxy (Caddy is easiest — HTTPS by default with one config line).
- Use **Cloudflare Tunnel** (free) instead of opening ports directly — it proxies traffic through Cloudflare's edge, hides your IP, and blocks common attacks.
- Keep the OS patched. Enable automatic security updates.
- Serve only the site directory, nothing else. Do NOT share a C:\ drive to the public.

---

## 4. Headers explained (what each one prevents)

| Header                        | Prevents                                              |
| ----------------------------- | ----------------------------------------------------- |
| `Strict-Transport-Security`   | SSL-stripping / HTTP-downgrade attacks                |
| `Content-Security-Policy`     | XSS by restricting where scripts/styles/images can load from |
| `X-Frame-Options: DENY`       | Clickjacking (embedding your site in a hidden iframe) |
| `X-Content-Type-Options`      | MIME-sniffing attacks                                 |
| `Referrer-Policy`             | Leaking full URLs to third parties                    |
| `Permissions-Policy`          | Browser APIs (camera/mic/geo) you don't use           |
| `Cross-Origin-*-Policy`       | Spectre-class side-channel attacks                    |

`.htaccess` sets these for Apache. `_headers` sets them for Netlify-style hosts. `nginx.conf.sample` shows the Nginx syntax.

---

## 5. After deployment — verify

Run these checks once you're live:

- **SSL Labs** → https://www.ssllabs.com/ssltest/ — expect an A or A+.
- **Mozilla Observatory** → https://observatory.mozilla.org/ — expect A+ with the headers above.
- **securityheaders.com** → https://securityheaders.com/ — expect A or A+.
- **Lighthouse** (Chrome DevTools) → Best Practices should be ≥ 95.

---

## 6. CSP: why `'unsafe-inline'` for scripts?

The JSON-LD SEO block (`<script type="application/ld+json">`) is inline. It's not executable JavaScript — it's just data the search crawler reads — but CSP doesn't distinguish, so we allow inline scripts.

If you want a stricter CSP later:
1. Compute the SHA-256 of the JSON-LD block.
2. Replace `'unsafe-inline'` with `'sha256-<hash>'` in both the meta tag and `.htaccess`/`_headers`.
3. Re-compute the hash every time you edit the JSON-LD.

Not worth the brittleness for a solo-maintained static site — but the option is there.

---

## 7. If you add features later

Before adding *any* of the following, update the CSP:
- Google Analytics / Tag Manager → `script-src https://www.googletagmanager.com` and `connect-src https://www.google-analytics.com`
- Embedded YouTube videos → `frame-src https://www.youtube-nocookie.com`
- A contact form that posts to a real backend → `form-action <your-api-domain>`
- Stripe / Square checkout → follow their CSP recipe docs

Don't paste third-party widgets without checking. Every script you add has the same privileges as your own code.
