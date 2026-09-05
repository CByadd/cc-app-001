import { chromium } from 'playwright';

const SOURCE = 'https://vijosbeadivaa.com';

async function explore() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  console.log('=== PRODUCT LISTING PAGE ===');
  await page.goto(`${SOURCE}/products`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(5000);
  
  console.log('Title:', await page.title());
  
  // Get ALL links to understand link structure
  const allLinks = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a')).map(a => ({
      href: a.getAttribute('href'),
      fullHref: a.href,
      text: a.textContent?.trim().slice(0, 80),
    }))
  );
  
  // Filter for product-related links (any path segment with product-related words)
  const prodLinks = allLinks.filter(l => 
    l.href && (l.href.includes('product') || l.href.includes('/item') || /^\/[^/]+$/.test(l.href))
  );
  console.log(`\nAll links (${allLinks.length}):`);
  allLinks.slice(0, 30).forEach(l => console.log('  href=' + l.href + ' | text="' + l.text + '"'));
  
  // Get the rendered HTML of what looks like product cards
  const productElements = await page.evaluate(() => {
    // Find elements containing product info
    const items = document.querySelectorAll('[class*="product"], [class*="Product"], [class*="card"], [class*="item"]');
    return Array.from(items).slice(0, 5).map(el => ({
      outerHTML: el.outerHTML.slice(0, 1000),
      tagName: el.tagName,
      className: (el.className || '').slice(0, 150),
    }));
  });
  console.log('\nProduct element HTML samples:');
  productElements.forEach((el, i) => {
    console.log(`\n--- Element ${i + 1} (${el.tagName}.${el.className}) ---`);
    console.log(el.outerHTML.slice(0, 800));
  });
  
  // Also find the API calls the page makes
  console.log('\n=== Checking API responses ===');
  const responses = [];
  page.on('response', response => {
    if (response.url().includes('api') || response.url().includes('/items')) {
      responses.push({ url: response.url(), status: response.status() });
    }
  });
  
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(5000);
  
  console.log('API responses captured:');
  responses.forEach(r => console.log(`  ${r.status} ${r.url}`));

  await browser.close();
}

explore().catch(console.error);
