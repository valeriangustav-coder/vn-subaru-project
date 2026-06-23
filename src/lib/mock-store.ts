// Mock data store backed by localStorage. Simulates a Laravel REST API.
// Swap with real fetch() calls to your Laravel backend later — shapes match openapi.yaml.

export type UserRole = "admin" | "mechanic" | "accountant";

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  customerId: string;
  plate: string;
  model: string;
  year: number;
  mileage: number;
  vin?: string;
  color?: string;
}

export interface Part {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number;
  reorderLevel: number;
  unitPrice: number; // TZS
}

export interface InvoiceItem {
  description: string;
  qty: number;
  unitPrice: number; // TZS
}

export interface Invoice {
  id: string;
  number: string;
  customerId: string;
  vehicleId?: string;
  items: InvoiceItem[];
  vatRate: number; // 0.18
  status: "draft" | "issued" | "paid" | "overdue";
  issuedAt: string;
  paidAt?: string;
}

const KEY = "vn-subaru-db-v1";

interface DB {
  customers: Customer[];
  vehicles: Vehicle[];
  parts: Part[];
  invoices: Invoice[];
}

function seed(): DB {
  return {
    customers: [
      { id: "c1", name: "Juma Mwakyembe", phone: "+255 712 345 678", email: "juma@example.tz", city: "Dar es Salaam", createdAt: "2025-01-12" },
      { id: "c2", name: "Asha Mollel", phone: "+255 765 998 110", email: "asha.m@example.tz", city: "Arusha", createdAt: "2025-02-04" },
      { id: "c3", name: "Baraka Kileo", phone: "+255 754 220 991", city: "Mwanza", createdAt: "2025-03-18" },
      { id: "c4", name: "Neema Shirima", phone: "+255 786 110 220", email: "neema@example.tz", city: "Dodoma", createdAt: "2025-04-22" },
    ],
    vehicles: [
      { id: "v1", customerId: "c1", plate: "T 123 ABC", model: "Subaru Forester", year: 2018, mileage: 96450, vin: "JF2SJAEC8JH500123", color: "Pearl White" },
      { id: "v2", customerId: "c1", plate: "T 988 XYZ", model: "Subaru Outback", year: 2020, mileage: 54210, color: "Crystal Black" },
      { id: "v3", customerId: "c2", plate: "T 552 DEK", model: "Subaru Impreza", year: 2015, mileage: 142000, color: "WR Blue" },
      { id: "v4", customerId: "c3", plate: "T 770 LKM", model: "Subaru Legacy", year: 2017, mileage: 118500, color: "Silver" },
      { id: "v5", customerId: "c4", plate: "T 411 GGT", model: "Subaru XV", year: 2021, mileage: 28900, color: "Plasma Yellow" },
    ],
    parts: [
      { id: "p1", sku: "OF-EJ25", name: "Oil Filter EJ25", category: "Filters", stock: 24, reorderLevel: 10, unitPrice: 18000 },
      { id: "p2", sku: "BP-FRONT-FB", name: "Front Brake Pads (FB engine)", category: "Brakes", stock: 6, reorderLevel: 8, unitPrice: 145000 },
      { id: "p3", sku: "SP-NGK-LFR6", name: "Spark Plug NGK LFR6", category: "Ignition", stock: 48, reorderLevel: 20, unitPrice: 12000 },
      { id: "p4", sku: "TB-EJ20", name: "Timing Belt EJ20", category: "Engine", stock: 3, reorderLevel: 5, unitPrice: 320000 },
      { id: "p5", sku: "AF-IMP", name: "Air Filter Impreza", category: "Filters", stock: 18, reorderLevel: 8, unitPrice: 35000 },
      { id: "p6", sku: "CVT-OIL-5L", name: "CVT Fluid 5L", category: "Fluids", stock: 11, reorderLevel: 6, unitPrice: 210000 },
      { id: "p7", sku: "WB-FORE", name: "Wheel Bearing Forester", category: "Suspension", stock: 2, reorderLevel: 4, unitPrice: 285000 },
    ],
    invoices: [
      {
        id: "i1", number: "INV-2025-0001", customerId: "c1", vehicleId: "v1",
        items: [
          { description: "Engine oil service", qty: 1, unitPrice: 180000 },
          { description: "Oil Filter EJ25", qty: 1, unitPrice: 18000 },
          { description: "Labour (1.5h)", qty: 1, unitPrice: 90000 },
        ],
        vatRate: 0.18, status: "paid", issuedAt: "2025-05-02", paidAt: "2025-05-02",
      },
      {
        id: "i2", number: "INV-2025-0002", customerId: "c2", vehicleId: "v3",
        items: [
          { description: "Front brake pads replacement", qty: 1, unitPrice: 145000 },
          { description: "Labour (2h)", qty: 1, unitPrice: 120000 },
        ],
        vatRate: 0.18, status: "issued", issuedAt: "2025-06-10",
      },
      {
        id: "i3", number: "INV-2025-0003", customerId: "c4", vehicleId: "v5",
        items: [
          { description: "Major service 30k", qty: 1, unitPrice: 650000 },
        ],
        vatRate: 0.18, status: "overdue", issuedAt: "2025-04-15",
      },
    ],
  };
}

function load(): DB {
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      window.localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    return JSON.parse(raw) as DB;
  } catch {
    return seed();
  }
}

function save(db: DB) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(db));
  window.dispatchEvent(new Event("vn-db-change"));
}

export const db = {
  all: () => load(),
  reset: () => {
    const s = seed();
    save(s);
    return s;
  },

  // Customers
  listCustomers: () => load().customers,
  addCustomer: (c: Omit<Customer, "id" | "createdAt">) => {
    const data = load();
    const next: Customer = { ...c, id: `c${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) };
    data.customers.unshift(next);
    save(data);
    return next;
  },
  deleteCustomer: (id: string) => {
    const data = load();
    data.customers = data.customers.filter((c) => c.id !== id);
    data.vehicles = data.vehicles.filter((v) => v.customerId !== id);
    save(data);
  },

  // Vehicles
  listVehicles: () => load().vehicles,
  addVehicle: (v: Omit<Vehicle, "id">) => {
    const data = load();
    const next: Vehicle = { ...v, id: `v${Date.now()}` };
    data.vehicles.unshift(next);
    save(data);
    return next;
  },
  deleteVehicle: (id: string) => {
    const data = load();
    data.vehicles = data.vehicles.filter((v) => v.id !== id);
    save(data);
  },

  // Parts
  listParts: () => load().parts,
  addPart: (p: Omit<Part, "id">) => {
    const data = load();
    const next: Part = { ...p, id: `p${Date.now()}` };
    data.parts.unshift(next);
    save(data);
    return next;
  },
  updatePartStock: (id: string, stock: number) => {
    const data = load();
    const p = data.parts.find((x) => x.id === id);
    if (p) p.stock = stock;
    save(data);
  },
  deletePart: (id: string) => {
    const data = load();
    data.parts = data.parts.filter((p) => p.id !== id);
    save(data);
  },

  // Invoices
  listInvoices: () => load().invoices,
  addInvoice: (i: Omit<Invoice, "id" | "number">) => {
    const data = load();
    const seq = data.invoices.length + 1;
    const next: Invoice = {
      ...i,
      id: `i${Date.now()}`,
      number: `INV-${new Date().getFullYear()}-${String(seq).padStart(4, "0")}`,
    };
    data.invoices.unshift(next);
    save(data);
    return next;
  },
  setInvoiceStatus: (id: string, status: Invoice["status"]) => {
    const data = load();
    const inv = data.invoices.find((x) => x.id === id);
    if (inv) {
      inv.status = status;
      if (status === "paid") inv.paidAt = new Date().toISOString().slice(0, 10);
    }
    save(data);
  },
  deleteInvoice: (id: string) => {
    const data = load();
    data.invoices = data.invoices.filter((i) => i.id !== id);
    save(data);
  },
};

export function invoiceTotals(inv: Invoice) {
  const subtotal = inv.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
  const vat = subtotal * inv.vatRate;
  return { subtotal, vat, total: subtotal + vat };
}

export const TZS = (n: number) =>
  new Intl.NumberFormat("en-TZ", { style: "currency", currency: "TZS", maximumFractionDigits: 0 }).format(n);
