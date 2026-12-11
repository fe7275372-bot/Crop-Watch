import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { loadDatabase, saveDatabase, toPublicUser } from './server/db';
import { hashPassword, signSessionToken, verifyPassword, verifySessionToken } from './server/auth';
import type {
  ActivityLog,
  Category,
  ContactMessage,
  Market,
  MarketPrice,
  PriceHistoryEntry,
  PriceStatus,
  PriceSubmission,
  Product,
  ProductPost,
  ProductUnit,
  UserType,
} from './src/types';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

interface AuthedRequest extends Request {
  authUser?: {
    id: string;
    email: string;
    name: string;
    role: 'admin' | 'user';
    userType: UserType;
  };
}

function recordActivity(
  userId: string,
  userName: string,
  userRole: 'admin' | 'user',
  action: string,
  details: string
) {
  const db = loadDatabase();
  const entry: ActivityLog = {
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    userId,
    userName,
    userRole,
    action,
    details,
    timestamp: new Date().toISOString(),
  };
  db.activityLogs.unshift(entry);
  if (db.activityLogs.length > 200) {
    db.activityLogs = db.activityLogs.slice(0, 200);
  }
  saveDatabase(db);
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
    return;
  }
  const db = loadDatabase();
  const user = db.users.find((u) => u.id === session.uid);
  if (!user || !user.isActive) {
    res.status(403).json({ error: 'Account is inactive or not found.' });
    return;
  }
  req.authUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    userType: user.userType,
  };
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    next();
  });
}

function computePriceStatus(currentPrice: number, previousPrice: number): PriceStatus {
  if (currentPrice > previousPrice) return 'Price Increased';
  if (currentPrice < previousPrice) return 'Price Decreased';
  return 'Stable Price';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Ensure DB is initialized on startup
  loadDatabase();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'crop-watch-bukidnon' });
  });

  // Public overview data
  app.get('/api/public/overview', (_req, res) => {
    const db = loadDatabase();
    res.json({
      categories: db.categories,
      markets: db.markets,
      products: db.products,
      marketPrices: db.marketPrices,
      priceHistory: db.priceHistory,
      productPosts: db.productPosts.filter((p) => p.status === 'published'),
    });
  });

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, userType, municipality, phone, bio } = req.body ?? {};
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Please provide your full name (at least 2 characters).' });
      return;
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!password || typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const db = loadDatabase();
    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const allowedUserTypes: UserType[] = ['farmer', 'vendor', 'consumer'];
    const safeUserType: UserType = allowedUserTypes.includes(userType) ? userType : 'farmer';
    const now = new Date().toISOString();

    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      role: 'user' as const,
      userType: safeUserType,
      municipality: typeof municipality === 'string' && municipality.trim() ? municipality.trim() : 'Malaybalay City',
      phone: typeof phone === 'string' ? phone.trim() : '',
      bio: typeof bio === 'string' ? bio.trim() : '',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    db.users.push(newUser);
    saveDatabase(db);
    recordActivity(newUser.id, newUser.name, 'user', 'Registered Account', `${safeUserType} in ${newUser.municipality}`);

    const token = signSessionToken({ uid: newUser.id, email: newUser.email, role: newUser.role });
    res.status(201).json({ token, user: toPublicUser(newUser) });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password, loginPortal } = req.body ?? {};
    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const db = loadDatabase();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (!user.isActive) {
      res.status(403).json({ error: 'This account has been deactivated by an administrator.' });
      return;
    }
    if (loginPortal === 'admin' && user.role !== 'admin') {
      res.status(403).json({ error: 'This account does not have Administrator access. Please use User Login.' });
      return;
    }

    recordActivity(user.id, user.name, user.role, 'Signed In', `Logged in via ${user.role === 'admin' ? 'Admin Portal' : 'User Portal'}`);
    const token = signSessionToken({ uid: user.id, email: user.email, role: user.role });
    res.json({ token, user: toPublicUser(user) });
  });

  // Auth: Me
  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const user = db.users.find((u) => u.id === req.authUser!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: toPublicUser(user) });
  });

  // Auth: Update Profile
  app.put('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
    const { name, municipality, phone, bio, userType } = req.body ?? {};
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Name must be at least 2 characters.' });
      return;
    }
    const db = loadDatabase();
    const idx = db.users.findIndex((u) => u.id === req.authUser!.id);
    if (idx === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const existing = db.users[idx];
    const allowedUserTypes: UserType[] = existing.role === 'admin'
      ? ['administrator', 'farmer', 'vendor', 'consumer']
      : ['farmer', 'vendor', 'consumer'];

    db.users[idx] = {
      ...existing,
      name: name.trim(),
      municipality: typeof municipality === 'string' && municipality.trim() ? municipality.trim() : existing.municipality,
      phone: typeof phone === 'string' ? phone.trim() : existing.phone,
      bio: typeof bio === 'string' ? bio.trim() : existing.bio,
      userType: allowedUserTypes.includes(userType) ? userType : existing.userType,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    recordActivity(existing.id, db.users[idx].name, existing.role, 'Updated Profile', 'Updated personal profile details');
    res.json({ user: toPublicUser(db.users[idx]) });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
    recordActivity(req.authUser!.id, req.authUser!.name, req.authUser!.role, 'Signed Out', 'Ended active session');
    res.json({ ok: true });
  });

  // User Price Submissions
  app.get('/api/submissions/mine', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const items = db.priceSubmissions.filter((s) => s.userId === req.authUser!.id);
    res.json({ submissions: items });
  });

  app.post('/api/submissions', requireAuth, (req: AuthedRequest, res) => {
    const { productId, marketId, suggestedPrice, minPrice, maxPrice, observedDate, notes } = req.body ?? {};
    const db = loadDatabase();
    const product = db.products.find((p) => p.id === productId);
    const market = db.markets.find((m) => m.id === marketId);
    if (!product || !market) {
      res.status(400).json({ error: 'Please select a valid product and Bukidnon market.' });
      return;
    }
    const numPrice = Number(suggestedPrice);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      res.status(400).json({ error: 'Suggested price must be a positive amount in Philippine Pesos.' });
      return;
    }
    const numMin = Number(minPrice) > 0 ? Number(minPrice) : Math.max(1, numPrice - 5);
    const numMax = Number(maxPrice) >= numPrice ? Number(maxPrice) : numPrice + 5;
    if (numMin > numPrice || numMax < numPrice) {
      res.status(400).json({ error: 'Ensure Minimum Price <= Suggested Price <= Maximum Price.' });
      return;
    }

    const submission: PriceSubmission = {
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      userId: req.authUser!.id,
      userName: req.authUser!.name,
      userType: req.authUser!.userType,
      productId: product.id,
      productName: product.name,
      marketId: market.id,
      marketName: market.name,
      suggestedPrice: numPrice,
      minPrice: numMin,
      maxPrice: numMax,
      unit: product.unit,
      observedDate: typeof observedDate === 'string' && observedDate ? observedDate : new Date().toISOString().slice(0, 10),
      notes: typeof notes === 'string' ? notes.trim() : '',
      status: 'pending',
      adminNote: '',
      reviewedBy: null,
      reviewedAt: null,
      createdAt: new Date().toISOString(),
    };

    db.priceSubmissions.unshift(submission);
    saveDatabase(db);
    recordActivity(
      req.authUser!.id,
      req.authUser!.name,
      req.authUser!.role,
      'Submitted Suggested Price',
      `Suggested ₱${numPrice} (${product.unit}) for ${product.name} at ${market.name}`
    );
    res.status(201).json({ submission });
  });

  // Public Contact Form
  app.post('/api/contact', (req, res) => {
    const { name, email, municipality, subject, message } = req.body ?? {};
    if (!name || !email || !subject || !message) {
      res.status(400).json({ error: 'All required contact fields must be completed.' });
      return;
    }
    const db = loadDatabase();
    const item: ContactMessage = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name: String(name).trim(),
      email: String(email).trim(),
      municipality: municipality ? String(municipality).trim() : 'Bukidnon',
      subject: String(subject).trim(),
      message: String(message).trim(),
      status: 'unread',
      createdAt: new Date().toISOString(),
    };
    db.contactMessages.unshift(item);
    saveDatabase(db);
    res.status(201).json({ ok: true, message: item });
  });

  // ==================== ADMIN ENDPOINTS ====================

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = loadDatabase();
    res.json({
      users: db.users.map(toPublicUser),
      submissions: db.priceSubmissions,
      posts: db.productPosts,
      activityLogs: db.activityLogs,
      contactMessages: db.contactMessages,
    });
  });

  // Upload image (base64 data URL)
  app.post('/api/upload', requireAdmin, (req, res) => {
    const { dataUrl, filename } = req.body ?? {};
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'No image data provided.' });
      return;
    }
    const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPG, and WEBP images are supported.' });
      return;
    }
    const ext = match[1] === 'image/png' ? 'png' : match[1] === 'image/webp' ? 'webp' : 'jpg';
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image file must be 4MB or smaller.' });
      return;
    }
    const safeBase = (typeof filename === 'string' ? filename : 'product')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 24) || 'product';
    const fileName = `${safeBase}-${Date.now()}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, fileName), buffer);
    res.json({ url: `/uploads/${fileName}` });
  });

  // Categories CRUD
  app.post('/api/admin/categories', requireAdmin, (req: AuthedRequest, res) => {
    const { name, description, imageUrl } = req.body ?? {};
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const db = loadDatabase();
    const cleanName = name.trim();
    if (db.categories.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
      res.status(409).json({ error: 'Category already exists.' });
      return;
    }
    const cat: Category = {
      id: `cat-${crypto.randomUUID().slice(0, 6)}`,
      name: cleanName,
      slug: cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: typeof description === 'string' ? description.trim() : '',
      imageUrl: typeof imageUrl === 'string' && imageUrl ? imageUrl : '/src/assets/images/category_vegetables_1796888189600.jpg',
      updatedAt: new Date().toISOString(),
    };
    db.categories.push(cat);
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Added Category', `Created category ${cat.name}`);
    res.status(201).json({ category: cat });
  });

  app.put('/api/admin/categories/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const idx = db.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    const { name, description, imageUrl } = req.body ?? {};
    const updatedName = typeof name === 'string' && name.trim() ? name.trim() : db.categories[idx].name;
    db.categories[idx] = {
      ...db.categories[idx],
      name: updatedName,
      slug: updatedName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: typeof description === 'string' ? description.trim() : db.categories[idx].description,
      imageUrl: typeof imageUrl === 'string' && imageUrl ? imageUrl : db.categories[idx].imageUrl,
      updatedAt: new Date().toISOString(),
    };
    // Sync categoryName across dependent records
    db.products.forEach((p) => {
      if (p.categoryId === db.categories[idx].id) p.categoryName = updatedName;
    });
    db.marketPrices.forEach((mp) => {
      if (mp.categoryId === db.categories[idx].id) mp.categoryName = updatedName;
    });
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Updated Category', `Updated category ${updatedName}`);
    res.json({ category: db.categories[idx] });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    if (db.products.some((p) => p.categoryId === req.params.id)) {
      res.status(400).json({ error: 'Cannot delete a category that still has assigned products.' });
      return;
    }
    const target = db.categories.find((c) => c.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    db.categories = db.categories.filter((c) => c.id !== req.params.id);
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Deleted Category', `Removed category ${target.name}`);
    res.json({ ok: true });
  });

  // Products CRUD
  app.post('/api/admin/products', requireAdmin, (req: AuthedRequest, res) => {
    const { name, categoryId, unit, description, imageUrl, isAvailable, isFeatured, isPopular } = req.body ?? {};
    const db = loadDatabase();
    const cat = db.categories.find((c) => c.id === categoryId);
    if (!name || typeof name !== 'string' || name.trim().length < 2 || !cat) {
      res.status(400).json({ error: 'Product name and valid agricultural category are required.' });
      return;
    }
    const validUnits: ProductUnit[] = ['per kilo', 'per sack', 'per piece'];
    const safeUnit: ProductUnit = validUnits.includes(unit) ? unit : 'per kilo';
    const now = new Date().toISOString();

    const product: Product = {
      id: `prd-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      categoryId: cat.id,
      categoryName: cat.name,
      unit: safeUnit,
      description: typeof description === 'string' ? description.trim() : '',
      imageUrl: typeof imageUrl === 'string' && imageUrl ? imageUrl : cat.imageUrl,
      isAvailable: typeof isAvailable === 'boolean' ? isAvailable : true,
      isFeatured: Boolean(isFeatured),
      isPopular: Boolean(isPopular),
      createdAt: now,
      updatedAt: now,
    };
    db.products.unshift(product);
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Added Product', `Added ${product.name} (${cat.name})`);
    res.status(201).json({ product });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const { name, categoryId, unit, description, imageUrl, isAvailable, isFeatured, isPopular } = req.body ?? {};
    const existing = db.products[idx];
    const cat = categoryId ? db.categories.find((c) => c.id === categoryId) : db.categories.find((c) => c.id === existing.categoryId);
    const validUnits: ProductUnit[] = ['per kilo', 'per sack', 'per piece'];

    const updated: Product = {
      ...existing,
      name: typeof name === 'string' && name.trim() ? name.trim() : existing.name,
      categoryId: cat ? cat.id : existing.categoryId,
      categoryName: cat ? cat.name : existing.categoryName,
      unit: validUnits.includes(unit) ? unit : existing.unit,
      description: typeof description === 'string' ? description.trim() : existing.description,
      imageUrl: typeof imageUrl === 'string' && imageUrl ? imageUrl : existing.imageUrl,
      isAvailable: typeof isAvailable === 'boolean' ? isAvailable : existing.isAvailable,
      isFeatured: typeof isFeatured === 'boolean' ? isFeatured : existing.isFeatured,
      isPopular: typeof isPopular === 'boolean' ? isPopular : existing.isPopular,
      updatedAt: new Date().toISOString(),
    };
    db.products[idx] = updated;
    // Sync names/units across market prices and posts
    db.marketPrices.forEach((mp) => {
      if (mp.productId === updated.id) {
        mp.productName = updated.name;
        mp.categoryId = updated.categoryId;
        mp.categoryName = updated.categoryName;
        mp.unit = updated.unit;
      }
    });
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Updated Product', `Updated ${updated.name}`);
    res.json({ product: updated });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const target = db.products.find((p) => p.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    db.products = db.products.filter((p) => p.id !== req.params.id);
    db.marketPrices = db.marketPrices.filter((mp) => mp.productId !== req.params.id);
    db.productPosts = db.productPosts.filter((pp) => pp.productId !== req.params.id);
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Deleted Product', `Deleted ${target.name} and linked market price rows`);
    res.json({ ok: true });
  });

  // Markets CRUD
  app.post('/api/admin/markets', requireAdmin, (req: AuthedRequest, res) => {
    const { name, municipality, address, marketDays, contactInfo, isActive } = req.body ?? {};
    if (!name || !municipality) {
      res.status(400).json({ error: 'Market name and Bukidnon municipality are required.' });
      return;
    }
    const db = loadDatabase();
    const market: Market = {
      id: `mkt-${crypto.randomUUID().slice(0, 8)}`,
      name: String(name).trim(),
      municipality: String(municipality).trim(),
      province: 'Bukidnon',
      address: address ? String(address).trim() : `${String(municipality).trim()}, Bukidnon`,
      marketDays: marketDays ? String(marketDays).trim() : 'Daily',
      contactInfo: contactInfo ? String(contactInfo).trim() : 'Municipal Market Office',
      isActive: typeof isActive === 'boolean' ? isActive : true,
      updatedAt: new Date().toISOString(),
    };
    db.markets.push(market);
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Added Market Location', `Added ${market.name}`);
    res.status(201).json({ market });
  });

  app.put('/api/admin/markets/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const idx = db.markets.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Market location not found.' });
      return;
    }
    const existing = db.markets[idx];
    const { name, municipality, address, marketDays, contactInfo, isActive } = req.body ?? {};
    const updated: Market = {
      ...existing,
      name: typeof name === 'string' && name.trim() ? name.trim() : existing.name,
      municipality: typeof municipality === 'string' && municipality.trim() ? municipality.trim() : existing.municipality,
      province: 'Bukidnon',
      address: typeof address === 'string' ? address.trim() : existing.address,
      marketDays: typeof marketDays === 'string' ? marketDays.trim() : existing.marketDays,
      contactInfo: typeof contactInfo === 'string' ? contactInfo.trim() : existing.contactInfo,
      isActive: typeof isActive === 'boolean' ? isActive : existing.isActive,
      updatedAt: new Date().toISOString(),
    };
    db.markets[idx] = updated;
    db.marketPrices.forEach((mp) => {
      if (mp.marketId === updated.id) mp.marketName = updated.name;
    });
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Updated Market Location', `Updated ${updated.name}`);
    res.json({ market: updated });
  });

  app.delete('/api/admin/markets/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const target = db.markets.find((m) => m.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Market location not found.' });
      return;
    }
    db.markets = db.markets.filter((m) => m.id !== req.params.id);
    db.marketPrices = db.marketPrices.filter((mp) => mp.marketId !== req.params.id);
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Deleted Market Location', `Removed ${target.name}`);
    res.json({ ok: true });
  });

  // Market Prices CRUD (with Official Admin Verification!)
  app.post('/api/admin/prices', requireAdmin, (req: AuthedRequest, res) => {
    const { productId, marketId, currentPrice, minPrice, maxPrice, unit, dateUpdated, confirmVerified, notes } = req.body ?? {};
    const db = loadDatabase();
    const product = db.products.find((p) => p.id === productId);
    const market = db.markets.find((m) => m.id === marketId);
    if (!product || !market) {
      res.status(400).json({ error: 'Valid product and market location are required.' });
      return;
    }
    const curr = Number(currentPrice);
    const min = Number(minPrice);
    const max = Number(maxPrice);
    if (!Number.isFinite(curr) || curr <= 0 || !Number.isFinite(min) || min <= 0 || !Number.isFinite(max) || max < min) {
      res.status(400).json({ error: 'Invalid price range. Ensure Min Price <= Current Price <= Max Price.' });
      return;
    }

    const existingIdx = db.marketPrices.findIndex((mp) => mp.productId === product.id && mp.marketId === market.id);
    const previousPrice = existingIdx >= 0 ? db.marketPrices[existingIdx].currentPrice : curr;
    const priceStatus = computePriceStatus(curr, previousPrice);
    const cleanDate = typeof dateUpdated === 'string' && dateUpdated ? dateUpdated : new Date().toISOString().slice(0, 10);
    const isVerified = Boolean(confirmVerified);
    const nowIso = new Date().toISOString();

    const record: MarketPrice = {
      id: existingIdx >= 0 ? db.marketPrices[existingIdx].id : `mp-${crypto.randomUUID().slice(0, 8)}`,
      productId: product.id,
      productName: product.name,
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      marketId: market.id,
      marketName: market.name,
      currentPrice: curr,
      minPrice: min,
      maxPrice: max,
      previousPrice,
      unit: unit || product.unit,
      dateUpdated: cleanDate,
      priceStatus,
      verificationStatus: isVerified ? 'VERIFIED' : 'DEMO_DATA',
      verifiedBy: isVerified ? req.authUser!.name : null,
      verifiedAt: isVerified ? nowIso : null,
      updatedBy: req.authUser!.name,
      notes: typeof notes === 'string' ? notes.trim() : '',
    };

    if (existingIdx >= 0) {
      db.marketPrices[existingIdx] = record;
    } else {
      db.marketPrices.unshift(record);
    }

    // Append to price history
    const histEntry: PriceHistoryEntry = {
      id: `ph-${crypto.randomUUID().slice(0, 8)}`,
      productId: product.id,
      productName: product.name,
      categoryName: product.categoryName,
      marketId: market.id,
      marketName: market.name,
      price: curr,
      minPrice: min,
      maxPrice: max,
      unit: record.unit,
      recordedDate: cleanDate,
      periodType: 'daily',
      verificationStatus: record.verificationStatus,
      recordedBy: req.authUser!.name,
    };
    db.priceHistory.push(histEntry);
    saveDatabase(db);

    recordActivity(
      req.authUser!.id,
      req.authUser!.name,
      'admin',
      isVerified ? 'Verified Market Price' : 'Updated Market Price',
      `Set ${product.name} at ${market.name} to ₱${curr} (${record.unit}) [${record.verificationStatus}]`
    );
    res.status(existingIdx >= 0 ? 200 : 201).json({ marketPrice: record });
  });

  app.put('/api/admin/prices/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const idx = db.marketPrices.findIndex((mp) => mp.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Market price record not found.' });
      return;
    }
    const existing = db.marketPrices[idx];
    const { currentPrice, minPrice, maxPrice, unit, dateUpdated, confirmVerified, notes } = req.body ?? {};
    const curr = currentPrice !== undefined ? Number(currentPrice) : existing.currentPrice;
    const min = minPrice !== undefined ? Number(minPrice) : existing.minPrice;
    const max = maxPrice !== undefined ? Number(maxPrice) : existing.maxPrice;
    if (!Number.isFinite(curr) || curr <= 0 || min > curr || max < curr) {
      res.status(400).json({ error: 'Invalid price figures. Ensure Min <= Current <= Max.' });
      return;
    }

    const cleanDate = typeof dateUpdated === 'string' && dateUpdated ? dateUpdated : new Date().toISOString().slice(0, 10);
    const isVerified = typeof confirmVerified === 'boolean' ? confirmVerified : existing.verificationStatus === 'VERIFIED';
    const nowIso = new Date().toISOString();

    const updated: MarketPrice = {
      ...existing,
      currentPrice: curr,
      minPrice: min,
      maxPrice: max,
      previousPrice: existing.currentPrice,
      unit: unit || existing.unit,
      dateUpdated: cleanDate,
      priceStatus: computePriceStatus(curr, existing.currentPrice),
      verificationStatus: isVerified ? 'VERIFIED' : 'DEMO_DATA',
      verifiedBy: isVerified ? req.authUser!.name : null,
      verifiedAt: isVerified ? nowIso : null,
      updatedBy: req.authUser!.name,
      notes: typeof notes === 'string' ? notes.trim() : existing.notes,
    };

    db.marketPrices[idx] = updated;
    db.priceHistory.push({
      id: `ph-${crypto.randomUUID().slice(0, 8)}`,
      productId: updated.productId,
      productName: updated.productName,
      categoryName: updated.categoryName,
      marketId: updated.marketId,
      marketName: updated.marketName,
      price: curr,
      minPrice: min,
      maxPrice: max,
      unit: updated.unit,
      recordedDate: cleanDate,
      periodType: 'daily',
      verificationStatus: updated.verificationStatus,
      recordedBy: req.authUser!.name,
    });
    saveDatabase(db);
    recordActivity(
      req.authUser!.id,
      req.authUser!.name,
      'admin',
      isVerified ? 'Verified Market Price' : 'Edited Market Price',
      `Updated ${updated.productName} at ${updated.marketName} to ₱${curr} (${updated.unit})`
    );
    res.json({ marketPrice: updated });
  });

  app.delete('/api/admin/prices/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const target = db.marketPrices.find((mp) => mp.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Price record not found.' });
      return;
    }
    db.marketPrices = db.marketPrices.filter((mp) => mp.id !== req.params.id);
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Deleted Market Price', `Removed ${target.productName} at ${target.marketName}`);
    res.json({ ok: true });
  });

  // Product Posts CRUD
  app.post('/api/admin/posts', requireAdmin, (req: AuthedRequest, res) => {
    const { title, productId, marketId, price, imageUrl, summary, content, status, confirmVerified } = req.body ?? {};
    const db = loadDatabase();
    const product = db.products.find((p) => p.id === productId);
    const market = db.markets.find((m) => m.id === marketId);
    if (!title || !product || !market || !Number(price)) {
      res.status(400).json({ error: 'Title, product, market location, and valid price are required.' });
      return;
    }
    const now = new Date().toISOString();
    const post: ProductPost = {
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
      title: String(title).trim(),
      productId: product.id,
      productName: product.name,
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      marketId: market.id,
      marketName: market.name,
      price: Number(price),
      unit: product.unit,
      imageUrl: typeof imageUrl === 'string' && imageUrl ? imageUrl : product.imageUrl,
      summary: typeof summary === 'string' ? summary.trim() : '',
      content: typeof content === 'string' ? content.trim() : '',
      status: status === 'unpublished' ? 'unpublished' : 'published',
      verificationStatus: confirmVerified ? 'VERIFIED' : 'DEMO_DATA',
      authorName: req.authUser!.name,
      createdAt: now,
      updatedAt: now,
    };
    db.productPosts.unshift(post);
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Created Product Post', `${post.title} (${post.status})`);
    res.status(201).json({ post });
  });

  app.put('/api/admin/posts/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const idx = db.productPosts.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product post not found.' });
      return;
    }
    const existing = db.productPosts[idx];
    const { title, productId, marketId, price, imageUrl, summary, content, status, confirmVerified } = req.body ?? {};
    const product = productId ? db.products.find((p) => p.id === productId) : undefined;
    const market = marketId ? db.markets.find((m) => m.id === marketId) : undefined;

    const updated: ProductPost = {
      ...existing,
      title: typeof title === 'string' && title.trim() ? title.trim() : existing.title,
      productId: product ? product.id : existing.productId,
      productName: product ? product.name : existing.productName,
      categoryId: product ? product.categoryId : existing.categoryId,
      categoryName: product ? product.categoryName : existing.categoryName,
      marketId: market ? market.id : existing.marketId,
      marketName: market ? market.name : existing.marketName,
      price: price !== undefined && Number(price) > 0 ? Number(price) : existing.price,
      unit: product ? product.unit : existing.unit,
      imageUrl: typeof imageUrl === 'string' && imageUrl ? imageUrl : existing.imageUrl,
      summary: typeof summary === 'string' ? summary.trim() : existing.summary,
      content: typeof content === 'string' ? content.trim() : existing.content,
      status: status === 'unpublished' || status === 'published' ? status : existing.status,
      verificationStatus: typeof confirmVerified === 'boolean' ? (confirmVerified ? 'VERIFIED' : 'DEMO_DATA') : existing.verificationStatus,
      updatedAt: new Date().toISOString(),
    };
    db.productPosts[idx] = updated;
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Updated Product Post', `${updated.title} (${updated.status})`);
    res.json({ post: updated });
  });

  app.delete('/api/admin/posts/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const target = db.productPosts.find((p) => p.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Product post not found.' });
      return;
    }
    db.productPosts = db.productPosts.filter((p) => p.id !== req.params.id);
    saveDatabase(db);
    recordActivity(req.authUser!.id, req.authUser!.name, 'admin', 'Deleted Product Post', `Removed post ${target.title}`);
    res.json({ ok: true });
  });

  // Review Price Submissions (Approve / Reject)
  app.put('/api/admin/submissions/:id', requireAdmin, (req: AuthedRequest, res) => {
    const { action, adminNote } = req.body ?? {};
    if (action !== 'approve' && action !== 'reject') {
      res.status(400).json({ error: 'Action must be "approve" or "reject".' });
      return;
    }
    const db = loadDatabase();
    const idx = db.priceSubmissions.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }
    const sub = db.priceSubmissions[idx];
    const nowIso = new Date().toISOString();

    db.priceSubmissions[idx] = {
      ...sub,
      status: action === 'approve' ? 'approved' : 'rejected',
      adminNote: typeof adminNote === 'string' ? adminNote.trim() : '',
      reviewedBy: req.authUser!.name,
      reviewedAt: nowIso,
    };

    if (action === 'approve') {
      const product = db.products.find((p) => p.id === sub.productId);
      const mpIdx = db.marketPrices.findIndex((mp) => mp.productId === sub.productId && mp.marketId === sub.marketId);
      const prev = mpIdx >= 0 ? db.marketPrices[mpIdx].currentPrice : sub.suggestedPrice;
      const updatedRecord: MarketPrice = {
        id: mpIdx >= 0 ? db.marketPrices[mpIdx].id : `mp-${crypto.randomUUID().slice(0, 8)}`,
        productId: sub.productId,
        productName: sub.productName,
        categoryId: product?.categoryId ?? 'cat-vegetables',
        categoryName: product?.categoryName ?? 'Vegetables',
        marketId: sub.marketId,
        marketName: sub.marketName,
        currentPrice: sub.suggestedPrice,
        minPrice: sub.minPrice,
        maxPrice: sub.maxPrice,
        previousPrice: prev,
        unit: sub.unit,
        dateUpdated: sub.observedDate,
        priceStatus: computePriceStatus(sub.suggestedPrice, prev),
        verificationStatus: 'VERIFIED',
        verifiedBy: req.authUser!.name,
        verifiedAt: nowIso,
        updatedBy: req.authUser!.name,
        notes: `Verified from community report by ${sub.userName}. ${sub.notes}`.trim(),
      };
      if (mpIdx >= 0) {
        db.marketPrices[mpIdx] = updatedRecord;
      } else {
        db.marketPrices.unshift(updatedRecord);
      }
      db.priceHistory.push({
        id: `ph-${crypto.randomUUID().slice(0, 8)}`,
        productId: updatedRecord.productId,
        productName: updatedRecord.productName,
        categoryName: updatedRecord.categoryName,
        marketId: updatedRecord.marketId,
        marketName: updatedRecord.marketName,
        price: updatedRecord.currentPrice,
        minPrice: updatedRecord.minPrice,
        maxPrice: updatedRecord.maxPrice,
        unit: updatedRecord.unit,
        recordedDate: sub.observedDate,
        periodType: 'daily',
        verificationStatus: 'VERIFIED',
        recordedBy: req.authUser!.name,
      });
    }

    saveDatabase(db);
    recordActivity(
      req.authUser!.id,
      req.authUser!.name,
      'admin',
      action === 'approve' ? 'Approved Price Submission' : 'Rejected Price Submission',
      `${action === 'approve' ? 'Verified' : 'Declined'} ₱${sub.suggestedPrice} for ${sub.productName} at ${sub.marketName}`
    );
    res.json({ submission: db.priceSubmissions[idx] });
  });

  // Admin: Manage Users
  app.put('/api/admin/users/:id', requireAdmin, (req: AuthedRequest, res) => {
    const db = loadDatabase();
    const idx = db.users.findIndex((u) => u.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const target = db.users[idx];
    if (target.id === req.authUser!.id && req.body?.isActive === false) {
      res.status(400).json({ error: 'You cannot deactivate your own active administrator account.' });
      return;
    }
    const { isActive, role, userType } = req.body ?? {};
    db.users[idx] = {
      ...target,
      isActive: typeof isActive === 'boolean' ? isActive : target.isActive,
      role: role === 'admin' || role === 'user' ? role : target.role,
      userType: userType || target.userType,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    recordActivity(
      req.authUser!.id,
      req.authUser!.name,
      'admin',
      'Updated User Account',
      `Updated ${target.name} (active=${db.users[idx].isActive}, role=${db.users[idx].role})`
    );
    res.json({ user: toPublicUser(db.users[idx]) });
  });

  // Vite middleware in development or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Crop Watch server listening on http://localhost:${PORT}`);
  });
}

startServer();
