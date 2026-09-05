import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_URL = 'https://cc-app-001-server.vercel.app/api/items/';
const OUTPUT_PATH = path.resolve(__dirname, '..', 'src', 'data', 'products.json');

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/[&]/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    || 'product';
}

function buildSpecs(p) {
  const s = {};
  if (p.color) s.color = p.color;
  if (p.beads || p['beads-size']) s.beads = p.beads || p['beads-size'];
  if (p.beadsSize) s.beads = p.beadsSize;
  if (p.pendant || p['pendant-size']) s.pendant = p.pendant || p['pendant-size'];
  if (p.pendantSize) s.pendant = p.pendantSize;
  if (p.type) s.type = p.type;
  if (p.ringSize) s.ringSize = p.ringSize;
  if (p.subcategory) s.subcategory = p.subcategory;
  if (p.Material) s.material = p.Material;
  if (p.size) s.size = p.size;
  if (p['total-beads']) s.totalBeads = p['total-beads'];
  if (p['total-length']) s.totalLength = p['total-length'];
  if (p.shape) s.shape = p.shape;
  return s;
}

function cleanDescription(desc) {
  if (!desc || desc.trim() === 'No description available' || desc.trim() === ' ') return '';
  return desc.trim();
}

function generateSeoDescription(name, category, description) {
  if (description) {
    const clean = description.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    if (clean.length > 10) return clean.slice(0, 160);
  }
  return `Beautiful ${name} - ${category} by Vijos Creations. Handcrafted jewelry with natural gemstones. Shop now for timeless elegance.`;
}

async function migrate() {
  console.log('Fetching products from API...');
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  const raw = await res.json();
  console.log(`Fetched ${raw.length} products`);

  const transformed = raw.map((p, idx) => {
    const name = p.name?.trim() || 'Unknown Product';
    const category = p.category?.trim() || 'Uncategorized';
    const slug = toSlug(name);
    const id = p._id || p.id || `prod-${idx + 1}`;
    const description = cleanDescription(p.description);
    const mainImage = p.mainImage || (p.images?.[0]) || '';
    const images = (
      p.images?.length > 0
        ? p.images
        : p.image
          ? (Array.isArray(p.image) ? p.image : [p.image])
          : [mainImage]
    ).filter(Boolean);

    const specs = Object.keys(buildSpecs(p)).length > 0 ? buildSpecs(p) : undefined;

    return {
      id,
      name,
      slug,
      price: Number(p.price) || 0,
      category,
      subcategory: p.subcategory || undefined,
      description,
      image: mainImage,
      images,
      specs,
      sku: `VC-${id.slice(-8).toUpperCase()}`,
      rating: p.rating || 0,
      shipment: p.shipment != null ? Number(p.shipment) : 0,
      seo: {
        title: `${name} | Vijos Creations`,
        description: generateSeoDescription(name, category, description),
        ogImage: mainImage,
        ogType: 'item',
      },
    };
  });

  // Remove duplicates by id (keep last occurrence)
  const seen = new Map();
  for (const p of transformed) {
    seen.set(p.id, p);
  }
  const unique = [...seen.values()];

  const json = JSON.stringify(unique, null, 2);
  fs.writeFileSync(OUTPUT_PATH, json, 'utf-8');
  console.log(`Written ${unique.length} products to ${OUTPUT_PATH}`);
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
