import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

// === CONFIGURATION ===
const CONFIG = {
  sourceUrl: 'https://vijosbeadivaa.com',
  apiUrl: 'https://cc-app-001-server.vercel.app/api/items/',
  imagesDir: path.resolve(PROJECT_ROOT, 'public', 'uploads', 'products'),
  dataFile: path.resolve(PROJECT_ROOT, 'src', 'data', 'products.json'),
  logFile: path.resolve(PROJECT_ROOT, 'logs', 'migration-log.json'),
  rateLimit: 500,
  maxRetries: 3,
};

// === STATISTICS ===
const stats = {
  startedAt: new Date().toISOString(),
  apiProducts: 0,
  playwrightExtracted: 0,
  imagesDownloaded: 0,
  imagesSkipped: 0,
  imagesFailed: 0,
  imagesConvertedWebp: 0,
  productsFailed: [],
  imagesFailedList: [],
  duplicatesSkipped: 0,
  existingProducts: 0,
  categories: [],
  totalImagesInApi: 0,
  completedAt: null,
};

// === HELPERS ===
function slugify(text) {
  return text.toLowerCase()
    .replace(/[&]/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80) || 'product';
}

function sanitizeFileName(url, index) {
  const urlObj = new URL(url);
  const parts = urlObj.pathname.split('/');
  const last = parts[parts.length - 1].split('?')[0];
  const ext = path.extname(last) || '.jpg';
  const name = path.basename(last, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
  return `${name}_${index}${ext}`;
}

async function downloadImage(url, destPath, retries = CONFIG.maxRetries) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { timeout: 30000 });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buffer = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(destPath, buffer);
      return buffer;
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise(r => setTimeout(r, 1000 * attempt));
    }
  }
}

async function convertToWebp(inputPath, outputPath) {
  try {
    await sharp(inputPath).webp({ quality: 85 }).toFile(outputPath);
    return true;
  } catch {
    return false;
  }
}

function generateSeo(product) {
  const name = product.name || 'Product';
  const category = product.category || 'Jewelry';
  const desc = product.description || '';
  const cleanDesc = desc.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  const seoDesc = cleanDesc.length > 20
    ? cleanDesc.slice(0, 155)
    : `Beautiful ${name} - ${category} by Vijos Creations. Handcrafted jewelry with natural gemstones.`;

  const keywords = [
    name.toLowerCase(), category.toLowerCase(),
    'vijos creations', 'handmade jewelry',
    ...(product.color ? [product.color.toLowerCase()] : []),
    ...(product.beads ? [product.beads.toLowerCase()] : []),
  ].filter(Boolean).join(', ');

  return {
    title: `${name} | Vijos Creations — ${category}`,
    description: seoDesc,
    keywords,
    ogImage: product.mainImage || product.images?.[0] || '',
    ogTitle: `${name} — Vijos Creations`,
    ogDescription: seoDesc,
    ogType: 'product',
    twitterCard: 'summary_large_image',
    twitterImage: product.mainImage || product.images?.[0] || '',
  };
}

function generateJsonLd(product, imageUrls) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: (product.description || '').replace(/<[^>]*>/g, '').trim(),
    image: imageUrls,
    sku: `VC-${(product._id || product.id || '').slice(-8).toUpperCase()}`,
    brand: { '@type': 'Brand', name: 'Vijos Creations' },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: `https://vijoscreations.com/product/${product._id || product.id}`,
    },
  };
}

function generateRelatedProducts(allProducts, product, count = 8) {
  const sameCategory = allProducts.filter(p =>
    p.id !== product.id && p.category === product.category
  );
  const sameSubcategory = allProducts.filter(p =>
    p.id !== product.id && p.subcategory && product.subcategory &&
    p.subcategory === product.subcategory
  );
  const others = allProducts.filter(p =>
    p.id !== product.id &&
    p.category !== product.category &&
    !sameCategory.find(sp => sp.id === p.id)
  );

  const related = [
    ...sameSubcategory.slice(0, 4),
    ...sameCategory.filter(p => !sameSubcategory.find(sp => sp.id === p.id)).slice(0, 4),
    ...others.slice(0, 4),
  ].slice(0, count);

  return related.map(p => ({ id: p.id, name: p.name, slug: p.slug }));
}

function generateFrequentlyBought(allProducts, product, count = 3) {
  const price = product.price;
  const similarPrice = allProducts.filter(p =>
    p.id !== product.id &&
    Math.abs(p.price - price) / price < 0.5
  ).slice(0, count);
  return similarPrice.map(p => ({ id: p.id, name: p.name }));
}

function autoGenerateDescription(product) {
  const name = product.name || 'this piece';
  const category = (product.category || 'jewelry').toLowerCase();
  const color = product.color || '';
  const beads = product.beads || '';
  const pendant = product.pendant || '';
  const material = product.Material || '';

  let desc = `Introducing ${name}, a meticulously handcrafted ${category}`;
  if (color) desc += ` featuring exquisite ${color.toLowerCase()} tones`;
  if (beads) desc += `, beautifully adorned with ${beads.toLowerCase()}`;
  if (pendant) desc += `, complemented by a ${pendant.toLowerCase()} pendant`;
  desc += `. Each piece is thoughtfully designed and handcrafted by skilled artisans at Vijos Creations, ensuring the highest quality and attention to detail.`;
  if (material) desc += ` Crafted with premium ${material}.`;
  desc += ` Perfect for those who appreciate the beauty of natural gemstones and artisanal craftsmanship.`;

  return desc;
}

function autoGenerateBenefits(product) {
  const name = product.name || 'this piece';
  const beads = product.beads || '';
  const stone = product.type || '';

  const benefits = [
    `Handcrafted with precision by skilled artisans at Vijos Creations`,
    `Made with genuine, ethically sourced natural gemstones`,
    `Versatile design suitable for both everyday wear and special occasions`,
  ];
  if (beads) benefits.push(`Premium quality ${beads.toLowerCase()} for lasting beauty`);
  if (stone) benefits.push(`Features authentic ${stone.toLowerCase()} with natural variations`);
  benefits.push(`Lightweight and comfortable for all-day wear`);

  return benefits;
}

function autoGenerateCare() {
  return [
    'Keep away from perfumes, lotions, and harsh chemicals',
    'Store in a soft pouch or jewelry box to prevent scratches',
    'Clean gently with a soft, dry cloth after each use',
    'Avoid exposure to extreme temperatures and humidity',
    'Remove before swimming, bathing, or exercising',
    'For natural stones, avoid prolonged direct sunlight to preserve color',
  ];
}

function autoGenerateSpecs(product) {
  const specs = {};
  if (product.color) specs.color = product.color;
  if (product.beads || product.beadsSize) specs.beads = product.beads || product.beadsSize;
  if (product['beads-size']) specs.beadsSize = product['beads-size'];
  if (product.pendant || product.pendantSize) specs.pendant = product.pendant || product.pendantSize;
  if (product['pendant-size']) specs.pendantSize = product['pendant-size'];
  if (product.ringSize) specs.ringSize = product.ringSize;
  if (product.type) specs.stone = product.type;
  if (product.Material) specs.material = product.Material;
  if (product.size) specs.size = product.size;
  if (product['total-beads']) specs.totalBeads = product['total-beads'];
  if (product['total-length']) specs.totalLength = product['total-length'];
  if (product.shape) specs.shape = product.shape;
  if (product.subcategory) specs.subcategory = product.subcategory;
  return specs;
}

// === MAIN MIGRATION ===
async function migrate() {
  console.log('='.repeat(60));
  console.log('  VIJOS CREATIONS — COMPLETE PRODUCT MIGRATION');
  console.log('='.repeat(60));
  console.log(`  Started: ${stats.startedAt}`);
  console.log(`  Source: ${CONFIG.sourceUrl}`);
  console.log('='.repeat(60));

  // Ensure directories exist
  fs.mkdirSync(CONFIG.imagesDir, { recursive: true });
  fs.mkdirSync(path.dirname(CONFIG.logFile), { recursive: true });

  // Load existing products to avoid duplicates
  let existingProducts = [];
  try {
    existingProducts = JSON.parse(fs.readFileSync(CONFIG.dataFile, 'utf-8'));
    stats.existingProducts = existingProducts.length;
    console.log(`\n📦 Existing products in database: ${existingProducts.length}`);
  } catch {
    console.log('\n📦 No existing products database found. Creating new one.');
  }
  const existingIds = new Set(existingProducts.map(p => p._id || p.id));

  // === STEP 1: Fetch all products from API ===
  console.log('\n📡 STEP 1: Fetching product data from API...');
  const apiRes = await fetch(CONFIG.apiUrl);
  const apiProducts = await apiRes.json();
  stats.apiProducts = apiProducts.length;
  console.log(`   Found ${apiProducts.length} products via API`);

  // Collect all image URLs for counting
  let totalApiImages = 0;
  for (const p of apiProducts) {
    if (p.images) totalApiImages += p.images.length;
    else if (p.image) totalApiImages += Array.isArray(p.image) ? p.image.length : 1;
  }
  stats.totalImagesInApi = totalApiImages;
  console.log(`   Total product images referenced: ${totalApiImages}`);

  // === STEP 2: Launch Playwright and crawl the old site ===
  console.log('\n🕷️  STEP 2: Launching Playwright to crawl old website...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  const page = await context.newPage();

  // Visit product listing page
  console.log(`   Navigating to ${CONFIG.sourceUrl}/products ...`);
  await page.goto(`${CONFIG.sourceUrl}/products`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
  await page.waitForTimeout(5000); // Wait for React to hydrate and render

  // Scroll down to trigger lazy loading
  await page.evaluate(async () => {
    const delay = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 5; i++) {
      window.scrollBy(0, 800);
      await delay(500);
    }
    window.scrollTo(0, 0);
    await delay(500);
  });

  // Extract all product data from the rendered listing page
  console.log('   Extracting product data from rendered page...');
  const listedProducts = await page.evaluate(() => {
    const products = [];
    const cards = document.querySelectorAll('[class*="grid"] > div, [class*="product"], article');

    // Find all product titles/names on the page
    const text = document.body.innerText;
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

    // Parse the structured listing
    const items = [];
    let current = null;
    for (const line of lines) {
      if (['Ring', 'Necklaces', 'Earings', 'Bracelets', 'Pendants', 'Pyramid',
           'Gemstones', 'Gomathi Chakra', 'Rose quartz pyramid', 'Black tourmaline pyramid',
           'Green jade Pyramid', 'Lakshmi pyramid', 'Amythest Pyramid',
           'Citrine Orgone Crystal Pyramid', 'Pyrite Zibo Coin', 'Jade Zibo Coin',
           '7 Chakara Pyramid', 'Pyrite Frame with Sri Chakra',
           'Category', 'Price', '₹0', '₹10000', 'Reset', 'Apply', 'Clear All Filters',
           'All Products', 'In Stock', 'Add to cart',
           'Vijos Creations', 'Home', 'Shop', 'Contact', 'Natural Stone Jewellery',
           'Discover our collection'].includes(line)) {
        continue;
      }
      if (line.startsWith('₹')) {
        if (current) {
          current.price = line;
          items.push(current);
          current = null;
        }
      } else if (['Necklace', 'Bracelets', 'Earrings', 'Ring', 'Healing products',
                   'Pyramid', 'ANKLETS', 'Premium', 'Other', 'Bracelet',
                   'Necklace', 'Earings'].includes(line)) {
        if (current) current.category = line;
      } else if (!current && line.length > 1 && line.length < 100) {
        current = { name: line, category: '', price: '' };
      }
    }
    if (current && current.name) items.push(current);

    return items;
  });

  console.log(`   Extracted ${listedProducts.length} products from page render`);

  // Visit product detail pages for each product
  console.log('\n🕷️  STEP 3: Visiting individual product pages...');
  const detailResults = [];

  for (let i = 0; i < apiProducts.length; i++) {
    const product = apiProducts[i];
    const id = product._id || product.id;
    const name = product.name || `Product ${i + 1}`;

    process.stdout.write(`   [${i + 1}/${apiProducts.length}] ${name.slice(0, 40)}... `);

    try {
      // Navigate to the detail page using the SPA route
      await page.goto(`${CONFIG.sourceUrl}/products/${id}`, {
        waitUntil: 'domcontentloaded',
        timeout: 20000,
      });
      await page.waitForTimeout(2000);

      // Extract visible data from the detail page
      const detailData = await page.evaluate(() => {
        const getText = (sel) => document.querySelector(sel)?.textContent?.trim() || '';
        const getAllText = (sel) => Array.from(document.querySelectorAll(sel))
          .map(el => el.textContent?.trim()).filter(Boolean);

        return {
          pageTitle: getText('h1'),
          pageDescription: getText('[class*="description"], [class*="Description"], p'),
          pagePrice: getText('[class*="price"], [class*="Price"]'),
          allText: document.body.innerText.slice(0, 3000),
          images: Array.from(document.querySelectorAll('img[src*="cloudinary"]'))
            .map(img => ({ src: img.src, alt: img.alt })),
          breadcrumbs: getAllText('nav a, [class*="breadcrumb"] a'),
        };
      });

      detailResults.push({ id, name, detailData, status: 'ok' });
      process.stdout.write('✅\n');

      // Rate limit
      await new Promise(r => setTimeout(r, CONFIG.rateLimit));
    } catch (err) {
      process.stdout.write(`⚠️  ${err.message.slice(0, 60)}\n`);
      detailResults.push({ id, name, status: 'error', error: err.message });
      stats.productsFailed.push({ id, name, error: err.message });
    }
  }

  await browser.close();
  console.log('\n   Playwright crawling complete.');

  stats.playwrightExtracted = detailResults.filter(r => r.status === 'ok').length;

  // === STEP 4: Download and convert images ===
  console.log('\n🖼️  STEP 4: Downloading and converting product images to WebP...');
  const imageMap = {}; // productId -> { localImages: [...], webpImages: [...] }

  for (let i = 0; i < apiProducts.length; i++) {
    const product = apiProducts[i];
    const id = product._id || product.id;
    const name = product.name || `Product ${i + 1}`;
    const imageUrls = [];

    // Collect all image URLs
    if (product.images?.length > 0) {
      imageUrls.push(...product.images);
    } else if (product.image) {
      imageUrls.push(...(Array.isArray(product.image) ? product.image : [product.image]));
    }
    if (product.mainImage && !imageUrls.includes(product.mainImage)) {
      imageUrls.unshift(product.mainImage);
    }

    // Remove duplicates
    const uniqueUrls = [...new Set(imageUrls)];
    const localImages = [];
    const webpImages = [];

    for (let j = 0; j < uniqueUrls.length; j++) {
      const url = uniqueUrls[j];
      const fileName = sanitizeFileName(url, j);
      const rawPath = path.join(CONFIG.imagesDir, `${id}_${j}_raw${path.extname(fileName)}`);
      const webpPath = path.join(CONFIG.imagesDir, `${id}_${j}.webp`);

      try {
        // Skip if WebP already exists
        if (fs.existsSync(webpPath)) {
          stats.imagesSkipped++;
          webpImages.push(`/uploads/products/${id}_${j}.webp`);
          localImages.push(`/uploads/products/${id}_${j}.webp`);
          continue;
        }

        // Download raw image
        const buffer = await downloadImage(url, rawPath);
        stats.imagesDownloaded++;

        // Convert to WebP
        const converted = await convertToWebp(rawPath, webpPath);
        if (converted) {
          stats.imagesConvertedWebp++;
          webpImages.push(`/uploads/products/${id}_${j}.webp`);
          localImages.push(`/uploads/products/${id}_${j}.webp`);
          // Remove raw file after conversion
          try { fs.unlinkSync(rawPath); } catch {}
        } else {
          // Fall back to original format
          webpImages.push(`/uploads/products/${id}_${j}${path.extname(fileName)}`);
          localImages.push(`/uploads/products/${id}_${j}${path.extname(fileName)}`);
        }
      } catch (err) {
        stats.imagesFailed++;
        stats.imagesFailedList.push({ productId: id, url, error: err.message });
        // Fall back to original Cloudinary URL
        webpImages.push(url);
        localImages.push(url);
      }
    }

    imageMap[id] = {
      mainImage: webpImages[0] || product.mainImage || uniqueUrls[0] || '',
      images: webpImages.length > 0 ? webpImages : [webpImages[0] || ''],
      rawImages: localImages,
    };

    if ((i + 1) % 10 === 0) {
      console.log(`   Processed ${i + 1}/${apiProducts.length} products' images`);
    }
  }

  console.log(`   Images downloaded: ${stats.imagesDownloaded}`);
  console.log(`   Converted to WebP: ${stats.imagesConvertedWebp}`);
  console.log(`   Skipped (already exist): ${stats.imagesSkipped}`);
  console.log(`   Failed: ${stats.imagesFailed}`);

  // === STEP 5: Transform and enrich product data ===
  console.log('\n✨ STEP 5: Enriching product data with SEO, specs, related products...');
  const categories = new Set();
  const transformed = [];

  for (const product of apiProducts) {
    const id = product._id || product.id;
    const name = product.name?.trim() || 'Unknown Product';
    const category = product.category?.trim() || 'Uncategorized';

    categories.add(category);

    // Check for duplicate
    if (existingIds.has(id)) {
      stats.duplicatesSkipped++;
      continue;
    }

    const images = imageMap[id] || {
      mainImage: product.mainImage || (product.images?.[0]) || '',
      images: product.images || [],
    };

    const description = (product.description?.trim() && product.description !== 'No description available')
      ? product.description.trim()
      : '';

    const specs = autoGenerateSpecs(product);
    const enrichedProduct = {
      id,
      _id: id,
      name,
      slug: slugify(name),
      price: Number(product.price) || 0,
      originalPrice: product.formattedPrice || null,
      category,
      subcategory: product.subcategory || null,
      collection: product.category || null,
      tags: [
        category.toLowerCase(),
        ...(product.subcategory ? [product.subcategory.toLowerCase()] : []),
        ...(product.type ? [product.type.toLowerCase()] : []),
      ],
      description: description || autoGenerateDescription(product),
      shortDescription: description.slice(0, 200) || (autoGenerateDescription(product).slice(0, 200)),
      image: images.mainImage,
      images: images.images,
      specs: Object.keys(specs).length > 0 ? specs : undefined,
      benefits: autoGenerateBenefits(product),
      careInstructions: autoGenerateCare(),
      material: product.Material || specs.material || null,
      stone: product.type || specs.stone || null,
      color: product.color || null,
      weight: null,
      sku: `VC-${id.slice(-8).toUpperCase()}`,
      stock: 10,
      stockStatus: 'in_stock',
      rating: product.rating || 0,
      numReviews: 0,
      shipment: product.shipment != null ? Number(product.shipment) : 0,
      shipping: product.shipment != null
        ? `Ships within 3-5 business days. Shipping: ₹${product.shipment}`
        : 'Free shipping on orders above ₹500',
      returnPolicy: 'Easy returns within 7 days of delivery. Items must be unused and in original packaging.',
      seo: generateSeo(product),
      jsonLd: generateJsonLd(product, images.images),
      createdAt: product.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    transformed.push(enrichedProduct);
  }

  stats.categories = [...categories];

  // === STEP 6: Generate related products ===
  console.log('\n🔗 STEP 6: Generating related products, frequently bought together...');
  const allProducts = [...existingProducts, ...transformed];

  for (const product of transformed) {
    product.relatedProducts = generateRelatedProducts(allProducts, product);
    product.frequentlyBoughtTogether = generateFrequentlyBought(allProducts, product);
    product.recommendedProducts = generateRelatedProducts(
      allProducts.filter(p => p.id !== product.id),
      product,
      4
    );
  }

  // === STEP 7: Write final database ===
  console.log('\n💾 STEP 7: Writing to database...');
  const finalData = [...existingProducts, ...transformed];
  fs.writeFileSync(CONFIG.dataFile, JSON.stringify(finalData, null, 2), 'utf-8');
  console.log(`   Written ${finalData.length} products to ${CONFIG.dataFile}`);
  console.log(`   New products added: ${transformed.length}`);
  console.log(`   Existing preserved: ${existingProducts.length}`);
  console.log(`   Duplicates skipped: ${stats.duplicatesSkipped}`);

  // === WRITE LOG ===
  stats.completedAt = new Date().toISOString();
  const logData = {
    stats,
    products: transformed.map(p => ({
      id: p.id, name: p.name, category: p.category, price: p.price,
      images: p.images.length, slug: p.slug,
    })),
  };
  fs.writeFileSync(CONFIG.logFile, JSON.stringify(logData, null, 2), 'utf-8');

  // === FINAL REPORT ===
  console.log('\n' + '='.repeat(60));
  console.log('  MIGRATION COMPLETE — FINAL REPORT');
  console.log('='.repeat(60));
  console.log(`  Started:              ${stats.startedAt}`);
  console.log(`  Completed:            ${stats.completedAt}`);
  console.log(`  Source:               ${CONFIG.sourceUrl}`);
  console.log(`  API Products Found:   ${stats.apiProducts}`);
  console.log(`  Products in DB:       ${finalData.length}`);
  console.log(`  New Products Added:   ${transformed.length}`);
  console.log(`  Existing Preserved:   ${existingProducts.length}`);
  console.log(`  Duplicates Skipped:   ${stats.duplicatesSkipped}`);
  console.log(`  Categories:           ${stats.categories.length}`);
  stats.categories.forEach(c => console.log(`    • ${c}`));
  console.log(`  Images Downloaded:    ${stats.imagesDownloaded}`);
  console.log(`  Images Convert WebP:  ${stats.imagesConvertedWebp}`);
  console.log(`  Images Skipped:       ${stats.imagesSkipped}`);
  console.log(`  Images Failed:        ${stats.imagesFailed}`);
  console.log(`  Products Failed:      ${stats.productsFailed.length}`);
  console.log(`  Log File:             ${CONFIG.logFile}`);
  console.log('='.repeat(60));
}

migrate().catch(err => {
  console.error('\n❌ Migration failed:', err);
  process.exit(1);
});
