import fs from "fs";
import path from "path";

export interface ShippingSettings {
  shippingEnabled: boolean;
  defaultCharge: number;
  freeShippingThreshold: number;
}

export interface ShippingMethod {
  id: number;
  name: string;
  charge: number;
  deliveryTime: string;
  isActive: boolean;
}

export interface ShippingData {
  settings: ShippingSettings;
  methods: ShippingMethod[];
}

const filePath = path.join(process.cwd(), "src/data/shipping.json");

function readData(): ShippingData {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

function writeData(data: ShippingData): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function getShippingSettings(): ShippingSettings {
  return readData().settings;
}

export function updateShippingSettings(updates: Partial<ShippingSettings>): ShippingSettings {
  const data = readData();
  data.settings = { ...data.settings, ...updates };
  writeData(data);
  return data.settings;
}

export function getShippingMethods(onlyActive = false): ShippingMethod[] {
  const data = readData();
  if (onlyActive) return data.methods.filter((m) => m.isActive);
  return [...data.methods];
}

export function createShippingMethod(input: Omit<ShippingMethod, "id">): ShippingMethod {
  const data = readData();
  const maxId = data.methods.reduce((max, m) => Math.max(max, m.id), 0);
  const method: ShippingMethod = { id: maxId + 1, ...input };
  data.methods.push(method);
  writeData(data);
  return method;
}

export function updateShippingMethod(id: number, updates: Partial<Omit<ShippingMethod, "id">>): ShippingMethod | null {
  const data = readData();
  const idx = data.methods.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  data.methods[idx] = { ...data.methods[idx], ...updates };
  writeData(data);
  return data.methods[idx];
}

export function deleteShippingMethod(id: number): boolean {
  const data = readData();
  const idx = data.methods.findIndex((m) => m.id === id);
  if (idx === -1) return false;
  data.methods.splice(idx, 1);
  writeData(data);
  return true;
}
