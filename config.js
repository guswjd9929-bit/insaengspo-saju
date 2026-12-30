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
    forecast: '', // 2027 Red Fire Goat Forecast — $4.99
    story: '',    // Full Saju Life Story — $7.99
    art: '',      // Custom Saju Art 3-Pack — +$4.99
    bundle: ''    // Complete Bundle — $14.99
  },

  // Cloudflare Worker endpoint that proxies Gumroad's
  // POST https://api.gumroad.com/v2/licenses/verify
  // Expected contract:
  //   POST { "license_key": "..." }  →  { "success": true, "refunded": false, "chargebacked": false }
  //   (or { "success": false, "message": "..." })
  workerVerifyUrl: '',

  // Local demo key used only while workerVerifyUrl is empty (preview build).
  demoKey: 'INSAENGSPO-DEMO',

  // Optional canonical site URL used for "Copy link" fallback (e.g. GitHub Pages).
  siteUrl: 'https://guswjd9929-bit.github.io/insaengspo-saju'
};
