import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const filePath = path.join(process.cwd(), 'src/data/products.json');

// GET: read products from products.json
export async function GET() {
  try {
    const fileData = fs.readFileSync(filePath, 'utf8');
    return NextResponse.json(JSON.parse(fileData));
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read products file' }, { status: 500 });
  }
}

// POST: Save or update product in products.json
export async function POST(req: Request) {
  try {
    const product = await req.json();
    const fileData = fs.readFileSync(filePath, 'utf8');
    let products = JSON.parse(fileData);

    const index = products.findIndex((p: any) => p.id === product.id);
    if (index !== -1) {
      // Update
      products[index] = product;
    } else {
      // Add
      products = [product, ...products];
    }

    fs.writeFileSync(filePath, JSON.stringify(products, null, 2));
    return NextResponse.json({ success: true, products });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save product' }, { status: 500 });
  }
}

// DELETE: Delete product from products.json
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    const fileData = fs.readFileSync(filePath, 'utf8');
    let products = JSON.parse(fileData);

    products = products.filter((p: any) => p.id !== id);

    fs.writeFileSync(filePath, JSON.stringify(products, null, 2));
    return NextResponse.json({ success: true, products });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
