/*!
 * config.js — Insaengspo global PWA configuration
 * ---------------------------------------------------------------
 * The app ships with empty links so nothing is charged or sent anywhere.
 * To go live: paste your Gumroad product URLs + Cloudflare Worker verify
 * URL below. No other code change is needed.
 */
window.INSAENGSPO_CONFIG = {
  brand: {
    name: 'Insaengspo',
    ko: '인생스포',
    tagline: 'Korean Saju · told like a story'
  },

  // Gumroad product links ("Share" URL of each product, e.g.
  // "https://yourname.gumroad.com/l/saju-2027"). Leave '' to run in demo mode.
  gumroad: {
    forecast: 'https://guswjd35.gumroad.com/l/insaengspo-2027-forecast', // 2027 Red Fire Goat Forecast — $4.99
    story: 'https://guswjd35.gumroad.com/l/insaengspo-life-story',        // Full Saju Life Story — $7.99
    art: 'https://guswjd35.gumroad.com/l/insaengspo-saju-art',            // Custom Saju Art 3-Pack — +$4.99
    bundle: 'https://guswjd35.gumroad.com/l/insaengspo-complete-bundle',  // Complete Bundle — $14.99
    compat: 'https://guswjd35.gumroad.com/l/insaengspo-compatibility'     // Couple Compatibility Report — $7.99 (v1.7.0)
  },

  // Cloudflare Worker endpoint that proxies Gumroad's
  // POST https://api.gumroad.com/v2/licenses/verify
  // Contract (see /worker/README.md):
  //   POST { "license_key": "..." }  →  { "success": true, "refunded": false, "chargebacked": false, "tier": "forecast" | "bundle" }
  //   (or { "success": false, "refunded": ..., "chargebacked": ..., "message": "..." })
  workerVerifyUrl: 'https://insaengspo-license-verify.guswjd9929.workers.dev/',

  // Local demo key used only while workerVerifyUrl is empty. Closed in production.
  demoKey: '',

  // Optional canonical site URL used for "Copy link" fallback (e.g. GitHub Pages).
  siteUrl: 'https://guswjd9929-bit.github.io/insaengspo-saju'
};
