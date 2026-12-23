#!/usr/bin/env node
// Reusable Node.js CLI automation starter.
// Usage: node index.js --url <loginUrl> --out cookies.txt
// Adapta i selettori/endpoint al task specifico del cliente.

const fs = require('fs');
const { program } = (() => { try { return require('commander'); } catch { return { program: null }; } })();

function parseArgs(argv) {
  const args = { url: '', out: 'cookies.txt', user: '', pass: '' };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--url') args.url = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else if (a === '--user') args.user = argv[++i];
    else if (a === '--pass') args.pass = argv[++i];
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.url) {
    console.error('Usage: node index.js --url <url> [--user u --pass p] [--out cookies.txt]');
    process.exit(1);
  }

  // Lazy-load puppeteer/playwright if available; otherwise fall back to fetch-based login.
  let browser = null;
  try {
    const puppeteer = require('puppeteer');
    browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(args.url, { waitUntil: 'networkidle2' });
    if (args.user && args.pass) {
      // Generic selectors — customize per site.
      await page.type('input[type="email"], input[name="email"], input[name="username"]', args.user, { delay: 30 });
      await page.type('input[type="password"]', args.pass, { delay: 30 });
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {}),
        page.click('button[type="submit"], input[type="submit"]'),
      ]);
    }
    const cookies = await page.cookies();
    const lines = cookies.map(c => `${c.name}=${c.value}; domain=${c.domain}; path=${c.path}`).join('\n');
    fs.writeFileSync(args.out, lines + '\n');
    console.log(`Saved ${cookies.length} cookies to ${args.out}`);
    await browser.close();
  } catch (e) {
    // Fallback: fetch-based (no JS rendering). Customize endpoint + payload.
    console.error('Puppeteer not available or failed:', e.message);
    console.error('Install with: npm i puppeteer');
    process.exit(2);
  }
}

main().catch(err => { console.error(err); process.exit(1); });
