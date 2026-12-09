import 'dotenv/config';
import express, { type Request } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth, type DecodedIdToken } from 'firebase-admin/auth';
import {
  CATALOGUE,
  HAMPER_BOX_OPTIONS,
  HAMPER_PIECES,
  scoreProduct,
  type CustomHamperRecord,
  type QuotationRecord,
  type RecommendationBrief,
} from './src/data/catalogue.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseConfigFile {
  projectId: string;
  firestoreDatabaseId: string;
}

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf-8'),
) as FirebaseConfigFile;

const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAdminAuth(adminApp);

const PACKAGING_TIERS = {
  kraft: { price: 0, label: 'Recycled Kraft Box (Included)' },
  linen: { price: 140, label: 'Handloom Linen Pouch (+₹140/unit)' },
  palm: { price: 220, label: 'Woven Palm-Leaf Box (+₹220/unit)' },
} as const;

const CUSTOMIZATION_TIERS = {
  none: { price: 0, label: 'No Custom Branding (₹0/unit)' },
  card: { price: 45, label: 'Printed Corporate Greeting Card (+₹45/unit)' },
  band: { price: 65, label: 'Custom Kraft Belly Band + Logo (+₹65/unit)' },
  tag: { price: 95, label: 'Engraved Wooden Tag + Greeting Card (+₹95/unit)' },
} as const;

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function clampStr(val: unknown, maxLen: number, fallback = ''): string {
  const s = typeof val === 'string' ? val.trim() : '';
  return (s || fallback).slice(0, maxLen);
}

function sanitizeEntityId(raw: string, fallbackPrefix = 'ID'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  return cleaned.length >= 2 ? cleaned : `${fallbackPrefix}-${Date.now()}`;
}

async function verifyBearerUser(
  req: Request,
): Promise<{ token: string; decoded: DecodedIdToken } | { status: number; error: string }> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { status: 401, error: 'Missing Authorization Bearer token.' };
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return { status: 401, error: 'Empty Firebase ID token.' };
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email_verified) {
      return {
        status: 403,
        error: 'Please verify your email address before submitting corporate requests.',
      };
    }
    return { token, decoded };
  } catch {
    return { status: 401, error: 'Invalid or expired Firebase authentication token.' };
  }
}

type FirestoreFieldValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { arrayValue: { values: FirestoreFieldValue[] } }
  | { mapValue: { fields: Record<string, FirestoreFieldValue> } };

function toFirestoreValue(val: unknown): FirestoreFieldValue {
  if (typeof val === 'string') return { stringValue: val };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return { integerValue: String(val) };
    return { doubleValue: val };
  }
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((item) => toFirestoreValue(item)) } };
  }
  if (val && typeof val === 'object') {
    const fields: Record<string, FirestoreFieldValue> = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val ?? '') };
}

function toFirestoreFields(obj: Record<string, unknown>): Record<string, FirestoreFieldValue> {
  const fields: Record<string, FirestoreFieldValue> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  return fields;
}

function readNumField(field: Record<string, unknown> | undefined): number | null {
  if (!field) return null;
  if (typeof field.integerValue === 'string') return Number(field.integerValue);
  if (typeof field.doubleValue === 'number') return field.doubleValue;
  return null;
}

function readStrField(field: Record<string, unknown> | undefined): string | null {
  if (!field) return null;
  return typeof field.stringValue === 'string' ? field.stringValue : null;
}

function readBoolField(field: Record<string, unknown> | undefined): boolean | null {
  if (!field) return null;
  return typeof field.booleanValue === 'boolean' ? field.booleanValue : null;
}

async function fetchAuthoritativeProduct(
  productId: string,
  idToken: string,
): Promise<{ id: string; name: string; price: number; moq: number; inStock: boolean } | null> {
  const safeId = sanitizeEntityId(productId, 'PROD');
  const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/products/${encodeURIComponent(safeId)}`;

  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (res.ok) {
      const docJson = (await res.json()) as {
        fields?: Record<string, Record<string, unknown>>;
      };
      if (docJson.fields) {
        const name = readStrField(docJson.fields.name);
        const price = readNumField(docJson.fields.price);
        const moq = readNumField(docJson.fields.moq);
        const inStock = readBoolField(docJson.fields.inStock);
        if (name && price !== null && moq !== null) {
          return {
            id: safeId,
            name,
            price,
            moq,
            inStock: inStock ?? true,
          };
        }
      }
    }
  } catch (err) {
    console.warn('Firestore REST product lookup skipped, checking seed catalogue:', err);
  }

  const catalogMatch = CATALOGUE.find((p) => p.id === safeId);
  if (!catalogMatch) return null;
  return {
    id: catalogMatch.id,
    name: catalogMatch.name,
    price: catalogMatch.price,
    moq: catalogMatch.moq,
    inStock: true,
  };
}

async function commitFirestoreCreateBatch(
  idToken: string,
  entries: {
    collection: string;
    docId: string;
    data: Record<string, unknown>;
    timestampFields: string[];
  }[],
): Promise<void> {
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents:commit`;
  const writes = entries.map((entry) => ({
    update: {
      name: `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/${entry.collection}/${entry.docId}`,
      fields: toFirestoreFields(entry.data),
    },
    updateTransforms: entry.timestampFields.map((fieldPath) => ({
      fieldPath,
      setToServerValue: 'REQUEST_TIME',
    })),
    currentDocument: { exists: false },
  }));

  const res = await fetch(commitUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ writes }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Firestore commit failed (${res.status}): ${errText}`);
  }
}

export function calculateAuthoritativeQuoteTotals(params: {
  unitPrice: number;
  qty: number;
  packagingPrice: number;
  customPrice: number;
}) {
  const subtotal = params.unitPrice * params.qty;
  let discountRate = 0;
  if (params.qty >= 300) discountRate = 0.15;
  else if (params.qty >= 150) discountRate = 0.1;
  else if (params.qty >= 50) discountRate = 0.05;

  const discountAmount = Math.round(subtotal * discountRate);
  const total =
    subtotal - discountAmount + params.packagingPrice * params.qty + params.customPrice * params.qty;
  const perGift = Math.round(total / params.qty);
  return { subtotal, discountRate, discountAmount, total, perGift };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Public Catalogue API
  app.get('/api/catalogue', (_req, res) => {
    res.json({ products: CATALOGUE });
  });

  // Deterministic Weighted Attribute & Budget Recommendation Endpoint
  app.post('/api/recommendations/score', (req, res) => {
    const body = (req.body ?? {}) as Partial<RecommendationBrief>;
    const brief: RecommendationBrief = {
      occasion: body.occasion || 'Client Appreciation',
      budget: Number(body.budget) || 1800,
      qty: Number(body.qty) || 50,
      recipient: body.recipient || 'Leadership & VIP Clients',
      category: body.category || 'Any',
      sustainability: body.sustainability || 'Handcrafted Natural',
      custom: body.custom || 'Logo Belly Band',
      notes: body.notes || '',
    };

    const ranked = CATALOGUE.map((p) => scoreProduct(p, brief))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    res.json({ brief, ranked });
  });

  // Gemini AI Gifting Concierge Endpoint (Server-side @google/genai)
  app.post('/api/recommendations/ai-brief', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets to use live AI brief analysis.',
      });
      return;
    }

    const body = (req.body ?? {}) as Partial<RecommendationBrief>;
    const brief: RecommendationBrief = {
      occasion: body.occasion || 'Client Appreciation',
      budget: Number(body.budget) || 1800,
      qty: Number(body.qty) || 50,
      recipient: body.recipient || 'Leadership & VIP Clients',
      category: body.category || 'Any',
      sustainability: body.sustainability || 'Handcrafted Natural',
      custom: body.custom || 'Logo Belly Band',
      notes: body.notes || '',
    };

    const ranked = CATALOGUE.map((p) => scoreProduct(p, brief))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const catalogueContext = ranked.map((r) => ({
        id: r.product.id,
        name: r.product.name,
        category: r.product.category,
        priceINR: r.product.price,
        moq: r.product.moq,
        materials: r.product.materials,
        weightedScore: r.score,
        reasons: r.reasons,
      }));

      const promptText = `You are Kottravai's B2B sustainable corporate gifting curator.
Analyze this client gifting brief and provide concise, practical corporate gifting recommendations grounded strictly in the provided catalogue candidates.

Brief:
- Occasion: ${brief.occasion}
- Target Budget per Gift: ₹${brief.budget}
- Quantity: ${brief.qty} units
- Recipient Type: ${brief.recipient}
- Category Preference: ${brief.category}
- Sustainability Priority: ${brief.sustainability}
- Branding/Customization: ${brief.custom}
- Additional Client Notes: ${brief.notes?.trim() || 'None provided'}

Top Catalogue Candidates:
${JSON.stringify(catalogueContext, null, 2)}

Return a JSON object with:
1. "curationSummary": A 2-sentence warm, editorial B2B advisory summary tailored to their occasion, budget, and notes.
2. "packagingTip": 1 concise recommendation on eco-friendly packaging and branding alignment.
3. "productInsights": An array of objects with "productId" and "aiNote" (1 crisp sentence explaining why that specific product fits the recipient and brief).`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              curationSummary: { type: Type.STRING },
              packagingTip: { type: Type.STRING },
              productInsights: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    productId: { type: Type.STRING },
                    aiNote: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        curationSummary?: string;
        packagingTip?: string;
        productInsights?: { productId: string; aiNote: string }[];
      };

      res.json({
        curationSummary: parsed.curationSummary || '',
        packagingTip: parsed.packagingTip || '',
        productInsights: parsed.productInsights || [],
      });
    } catch (err) {
      console.error('Gemini AI recommendation error:', err);
      const message = err instanceof Error ? err.message : 'Failed to generate AI recommendation';
      res.status(502).json({ error: message });
    }
  });

  // Authoritative Server-Side Quotation Submission (Never trusts client prices/totals)
  app.post('/api/quotes', async (req, res) => {
    const authResult = await verifyBearerUser(req);
    if ('error' in authResult) {
      res.status(authResult.status).json({ error: authResult.error });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const productId = clampStr(body.productId, 64);
    const companyName = clampStr(body.companyName, 140);
    const email = clampStr(body.email, 180);

    if (!productId || !companyName || !email) {
      res.status(400).json({ error: 'Product, company name, and business email are required.' });
      return;
    }

    const authoritativeProduct = await fetchAuthoritativeProduct(productId, authResult.token);
    if (!authoritativeProduct) {
      res.status(404).json({ error: `Product '${productId}' was not found in the catalogue.` });
      return;
    }
    if (!authoritativeProduct.inStock) {
      res.status(400).json({ error: `${authoritativeProduct.name} is currently out of stock.` });
      return;
    }

    const requestedQty = Math.floor(Number(body.qty));
    if (!Number.isFinite(requestedQty) || requestedQty < authoritativeProduct.moq || requestedQty > 100000) {
      res.status(400).json({
        error: `Minimum order quantity for ${authoritativeProduct.name} is ${authoritativeProduct.moq} units.`,
      });
      return;
    }

    const pkgKey = (typeof body.packagingOptionId === 'string'
      ? body.packagingOptionId
      : 'palm') as keyof typeof PACKAGING_TIERS;
    const customKey = (typeof body.customizationOptionId === 'string'
      ? body.customizationOptionId
      : 'band') as keyof typeof CUSTOMIZATION_TIERS;

    const packaging = PACKAGING_TIERS[pkgKey] ?? PACKAGING_TIERS.palm;
    const customization = CUSTOMIZATION_TIERS[customKey] ?? CUSTOMIZATION_TIERS.band;

    const { subtotal, discountRate, discountAmount, total, perGift } =
      calculateAuthoritativeQuoteTotals({
        unitPrice: authoritativeProduct.price,
        qty: requestedQty,
        packagingPrice: packaging.price,
        customPrice: customization.price,
      });

    const ref = sanitizeEntityId(`QT-2026-${Math.floor(4820 + Math.random() * 5000)}`, 'QT');
    const orderId = sanitizeEntityId(`ORD-2026-${Math.floor(1050 + Math.random() * 8900)}`, 'ORD');
    const deliveryCity = clampStr(body.deliveryCity, 100, 'Bengaluru');

    const record: QuotationRecord = {
      ref,
      ownerUid: authResult.decoded.uid,
      productId: authoritativeProduct.id,
      companyName,
      contactPerson: clampStr(body.contactPerson, 120, 'Corporate Buyer'),
      email,
      phone: clampStr(body.phone, 40, ''),
      occasion: clampStr(body.occasion, 100, 'Corporate Gifting'),
      productName: authoritativeProduct.name,
      unitPrice: authoritativeProduct.price,
      qty: requestedQty,
      packagingPrice: packaging.price,
      packagingLabel: packaging.label,
      customPrice: customization.price,
      customLabel: customization.label,
      deliveryCity,
      expectedDate: clampStr(body.expectedDate, 40, ''),
      notes: clampStr(body.notes, 1000, ''),
      subtotal,
      discountRate,
      discountAmount,
      total,
      perGift,
      status: 'Estimated',
      createdAt: new Date().toISOString(),
    };

    try {
      const { createdAt: _ignored, ...quotePayload } = record;
      await commitFirestoreCreateBatch(authResult.token, [
        {
          collection: 'quotes',
          docId: ref,
          data: quotePayload,
          timestampFields: ['createdAt'],
        },
        {
          collection: 'orders',
          docId: orderId,
          data: {
            id: orderId,
            ownerUid: authResult.decoded.uid,
            quoteRef: ref,
            client: record.companyName,
            city: record.deliveryCity,
            items: clampStr(`${record.productName} (${record.qty} units)`, 600),
            quoteApproved: false,
            total: record.total,
            status: 'Submitted',
            date: formatShortDate(new Date()),
          },
          timestampFields: ['createdAt', 'updatedAt'],
        },
      ]);

      res.status(201).json({ quote: record });
    } catch (err) {
      console.error('Quotation persistence failed:', err);
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to save quotation in Firestore.',
      });
    }
  });

  // Authoritative Server-Side Custom Hamper Submission (Never trusts client item/box prices)
  app.post('/api/hampers', async (req, res) => {
    const authResult = await verifyBearerUser(req);
    if ('error' in authResult) {
      res.status(authResult.status).json({ error: authResult.error });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > 20) {
      res.status(400).json({ error: 'Please include between 1 and 20 items in your custom hamper.' });
      return;
    }

    const validatedItems: { id: string; name: string; price: number; qty: number }[] = [];
    for (const raw of rawItems) {
      if (!raw || typeof raw !== 'object') continue;
      const itemId = clampStr((raw as { id?: unknown }).id, 64);
      const itemQty = Math.max(1, Math.min(20, Math.floor(Number((raw as { qty?: unknown }).qty) || 1)));
      const piece = HAMPER_PIECES.find((p) => p.id === itemId);
      if (!piece) {
        res.status(400).json({ error: `Unknown hamper piece '${itemId}'.` });
        return;
      }
      validatedItems.push({ id: piece.id, name: piece.name, price: piece.price, qty: itemQty });
    }

    if (validatedItems.length === 0) {
      res.status(400).json({ error: 'Please include at least one valid handcrafted piece.' });
      return;
    }

    const boxId = clampStr(body.boxId, 64, HAMPER_BOX_OPTIONS[0].id);
    const box = HAMPER_BOX_OPTIONS.find((b) => b.id === boxId) ?? HAMPER_BOX_OPTIONS[0];
    const batchQty = Math.max(20, Math.min(100000, Math.floor(Number(body.batchQty) || 50)));
    const itemsSum = validatedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const perHamper = box.price + itemsSum;
    const total = perHamper * batchQty;

    const hamperId = sanitizeEntityId(`HMP-2026-${Math.floor(100 + Math.random() * 899)}`, 'HMP');
    const quoteRef = sanitizeEntityId(`QT-2026-${Math.floor(4820 + Math.random() * 5000)}`, 'QT');
    const orderId = sanitizeEntityId(`ORD-2026-${Math.floor(1050 + Math.random() * 8900)}`, 'ORD');

    const companyCity = clampStr(body.companyCity, 140, 'Corporate Client');
    const occasion = clampStr(body.occasion, 80, 'Employee Welcome');
    const brandingOptions = (Array.isArray(body.brandingOptions) ? body.brandingOptions : [])
      .filter((b): b is string => typeof b === 'string')
      .slice(0, 5)
      .map((b) => clampStr(b, 80));

    const record: CustomHamperRecord = {
      id: hamperId,
      ownerUid: authResult.decoded.uid,
      occasion,
      boxName: box.name,
      boxPrice: box.price,
      batchQty,
      companyCity,
      brandingOptions,
      giftMessage: clampStr(body.giftMessage, 600, ''),
      items: validatedItems,
      perHamper,
      total,
      quoteRef,
      createdAt: new Date().toISOString(),
    };

    const city = companyCity.includes(',')
      ? clampStr(companyCity.split(',')[1], 80, 'Pan-India')
      : 'Pan-India';

    try {
      const { createdAt: _ignored, ...hamperPayload } = record;
      await commitFirestoreCreateBatch(authResult.token, [
        {
          collection: 'hampers',
          docId: hamperId,
          data: hamperPayload,
          timestampFields: ['createdAt'],
        },
        {
          collection: 'orders',
          docId: orderId,
          data: {
            id: orderId,
            ownerUid: authResult.decoded.uid,
            quoteRef,
            client: companyCity,
            city,
            items: clampStr(`Custom ${occasion} Hamper (${batchQty} units)`, 600),
            quoteApproved: false,
            total,
            status: 'Submitted',
            date: formatShortDate(new Date()),
          },
          timestampFields: ['createdAt', 'updatedAt'],
        },
      ]);

      res.status(201).json({ hamper: record });
    } catch (err) {
      console.error('Hamper quotation persistence failed:', err);
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to save custom hamper in Firestore.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    app.use('/images', express.static(path.join(__dirname, 'public', 'images'), { maxAge: '7d' }));
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use('/images', express.static(path.join(distDir, 'images'), { maxAge: '7d' }));
    app.use(
      express.static(distDir, {
        maxAge: '1d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      }),
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Kottravai server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Kottravai server:', err);
  process.exit(1);
});
