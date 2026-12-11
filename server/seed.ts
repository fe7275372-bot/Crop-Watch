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
  UserProfile,
} from '../src/types';
import { hashPassword } from './auth';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface DatabaseSchema {
  users: StoredUser[];
  categories: Category[];
  markets: Market[];
  products: Product[];
  marketPrices: MarketPrice[];
  priceHistory: PriceHistoryEntry[];
  productPosts: ProductPost[];
  priceSubmissions: PriceSubmission[];
  activityLogs: ActivityLog[];
  contactMessages: ContactMessage[];
}

const IMG_VEGETABLES = '/src/assets/images/category_vegetables_1796888189600.jpg';
const IMG_RICE_CORN = '/src/assets/images/category_rice_corn_1796888189424.jpg';
const IMG_BANANAS = '/src/assets/images/category_bananas_1796888189060.jpg';
const IMG_MARKET = '/src/assets/images/market_bukidnon_stall_1796888190289.jpg';

export function buildInitialDatabase(): DatabaseSchema {
  const now = '2026-12-09T08:00:00.000Z';

  const users: StoredUser[] = [
    {
      id: 'usr-admin-1',
      name: 'Elena Villanueva (Market Administrator)',
      email: 'admin@cropwatch.ph',
      passwordHash: hashPassword('Admin@CropWatch2026'),
      role: 'admin',
      userType: 'administrator',
      municipality: 'Malaybalay City',
      phone: '+63 917 555 0101',
      bio: 'Provincial Agricultural Market Price Monitoring Administrator for Bukidnon.',
      isActive: true,
      createdAt: '2026-09-01T08:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'usr-farmer-1',
      name: 'Mateo Magbanua',
      email: 'farmer@cropwatch.ph',
      passwordHash: hashPassword('Farmer@CropWatch2026'),
      role: 'user',
      userType: 'farmer',
      municipality: 'Impasug-ong',
      phone: '+63 918 555 0142',
      bio: 'Highland vegetable and carrot grower supplying Malaybalay and Valencia public markets.',
      isActive: true,
      createdAt: '2026-10-12T09:30:00.000Z',
      updatedAt: now,
    },
    {
      id: 'usr-buyer-1',
      name: 'Clarissa Dalisay',
      email: 'buyer@cropwatch.ph',
      passwordHash: hashPassword('Buyer@CropWatch2026'),
      role: 'user',
      userType: 'consumer',
      municipality: 'Valencia City',
      phone: '+63 919 555 0188',
      bio: 'Local market buyer and household food shopper monitoring rice and vegetable prices.',
      isActive: true,
      createdAt: '2026-11-04T11:15:00.000Z',
      updatedAt: now,
    },
  ];

  const categories: Category[] = [
    {
      id: 'cat-vegetables',
      name: 'Vegetables',
      slug: 'vegetables',
      description: 'Fresh highland and lowland vegetables traded across Bukidnon public markets.',
      imageUrl: IMG_VEGETABLES,
      updatedAt: now,
    },
    {
      id: 'cat-rice',
      name: 'Rice',
      slug: 'rice',
      description: 'Regular, well-milled, and premium milled rice varieties sold per kilo and per sack.',
      imageUrl: IMG_RICE_CORN,
      updatedAt: now,
    },
    {
      id: 'cat-corn',
      name: 'Corn',
      slug: 'corn',
      description: 'White corn grits and yellow feed corn harvested from Bukidnon farms.',
      imageUrl: IMG_RICE_CORN,
      updatedAt: now,
    },
    {
      id: 'cat-carrots',
      name: 'Carrots',
      slug: 'carrots',
      description: 'Freshly harvested Bukidnon highland carrots sorted for wholesale and retail.',
      imageUrl: IMG_VEGETABLES,
      updatedAt: now,
    },
    {
      id: 'cat-bananas',
      name: 'Bananas',
      slug: 'bananas',
      description: 'Lakatan, Latundan, and Saba cooking and dessert bananas.',
      imageUrl: IMG_BANANAS,
      updatedAt: now,
    },
  ];

  const markets: Market[] = [
    {
      id: 'mkt-malaybalay',
      name: 'Malaybalay City Public Market',
      municipality: 'Malaybalay City',
      province: 'Bukidnon',
      address: 'Fortich St, Brgy. 9, Malaybalay City, Bukidnon',
      marketDays: 'Daily (Peak: Wed & Sat)',
      contactInfo: 'Market Supervisor Desk · (088) 813-2241',
      isActive: true,
      updatedAt: now,
    },
    {
      id: 'mkt-valencia',
      name: 'Valencia City Public Market',
      municipality: 'Valencia City',
      province: 'Bukidnon',
      address: 'G. Lavina Ave, Poblacion, Valencia City, Bukidnon',
      marketDays: 'Daily (Peak: Tue & Fri)',
      contactInfo: 'Valencia Trading Post · (088) 828-1904',
      isActive: true,
      updatedAt: now,
    },
    {
      id: 'mkt-maramag',
      name: 'Maramag Public Market',
      municipality: 'Maramag',
      province: 'Bukidnon',
      address: 'North Poblacion, Maramag, Bukidnon',
      marketDays: 'Daily (Peak: Thu & Sun)',
      contactInfo: 'Maramag Market Office · (088) 356-1120',
      isActive: true,
      updatedAt: now,
    },
    {
      id: 'mkt-doncarlos',
      name: 'Don Carlos Public Market',
      municipality: 'Don Carlos',
      province: 'Bukidnon',
      address: 'Poblacion Sur, Don Carlos, Bukidnon',
      marketDays: 'Daily (Peak: Wed & Sun)',
      contactInfo: 'Don Carlos Municipal Market Desk',
      isActive: true,
      updatedAt: now,
    },
    {
      id: 'mkt-manolo',
      name: 'Manolo Fortich Public Market',
      municipality: 'Manolo Fortich',
      province: 'Bukidnon',
      address: 'Tankulan, Manolo Fortich, Bukidnon',
      marketDays: 'Daily (Peak: Mon & Fri)',
      contactInfo: 'Manolo Fortich Public Market Admin',
      isActive: true,
      updatedAt: now,
    },
    {
      id: 'mkt-quezon',
      name: 'Quezon Public Market',
      municipality: 'Quezon',
      province: 'Bukidnon',
      address: 'Poblacion, Quezon, Bukidnon',
      marketDays: 'Daily (Peak: Tue & Sat)',
      contactInfo: 'Quezon Municipal Market Office',
      isActive: true,
      updatedAt: now,
    },
    {
      id: 'mkt-sanfernando',
      name: 'San Fernando Public Market',
      municipality: 'San Fernando',
      province: 'Bukidnon',
      address: 'Halapitan, San Fernando, Bukidnon',
      marketDays: 'Mon, Wed, Sat',
      contactInfo: 'Halapitan Trading Center',
      isActive: true,
      updatedAt: now,
    },
    {
      id: 'mkt-impasugong',
      name: 'Impasug-ong Public Market',
      municipality: 'Impasug-ong',
      province: 'Bukidnon',
      address: 'Poblacion, Impasug-ong, Bukidnon',
      marketDays: 'Daily (Peak: Thu & Sun)',
      contactInfo: 'Impasug-ong Highland Produce Desk',
      isActive: true,
      updatedAt: now,
    },
    {
      id: 'mkt-sumilao',
      name: 'Sumilao Public Market',
      municipality: 'Sumilao',
      province: 'Bukidnon',
      address: 'Kisolon, Sumilao, Bukidnon',
      marketDays: 'Daily (Peak: Wed & Sat)',
      contactInfo: 'Sumilao Municipal Public Market',
      isActive: true,
      updatedAt: now,
    },
    {
      id: 'mkt-baungon',
      name: 'Baungon Public Market',
      municipality: 'Baungon',
      province: 'Bukidnon',
      address: 'Imbatug, Baungon, Bukidnon',
      marketDays: 'Tue, Thu, Sat',
      contactInfo: 'Baungon Market Monitoring Desk',
      isActive: true,
      updatedAt: now,
    },
  ];

  const productDefs: Array<{
    id: string;
    name: string;
    categoryId: string;
    categoryName: string;
    unit: ProductUnit;
    description: string;
    imageUrl: string;
    isFeatured: boolean;
    isPopular: boolean;
    basePrice: number;
  }> = [
    { id: 'prd-cabbage', name: 'Cabbage', categoryId: 'cat-vegetables', categoryName: 'Vegetables', unit: 'per kilo', description: 'Crisp green highland cabbage grown in Impasug-ong and Lantapan farms.', imageUrl: IMG_VEGETABLES, isFeatured: true, isPopular: true, basePrice: 68 },
    { id: 'prd-eggplant', name: 'Eggplant', categoryId: 'cat-vegetables', categoryName: 'Vegetables', unit: 'per kilo', description: 'Fresh purple long eggplant harvested daily from Bukidnon lowland farms.', imageUrl: IMG_VEGETABLES, isFeatured: false, isPopular: true, basePrice: 75 },
    { id: 'prd-tomato', name: 'Tomato', categoryId: 'cat-vegetables', categoryName: 'Vegetables', unit: 'per kilo', description: 'Firm, ripe red Bukidnon tomatoes packed for retail and wholesale stalls.', imageUrl: IMG_VEGETABLES, isFeatured: true, isPopular: true, basePrice: 82 },
    { id: 'prd-sayote', name: 'Sayote', categoryId: 'cat-vegetables', categoryName: 'Vegetables', unit: 'per kilo', description: 'Fresh green chayote (sayote) from cool highland barangays.', imageUrl: IMG_VEGETABLES, isFeatured: false, isPopular: false, basePrice: 40 },
    { id: 'prd-squash', name: 'Squash', categoryId: 'cat-vegetables', categoryName: 'Vegetables', unit: 'per kilo', description: 'Sweet mature kalabasa squash sold whole or sliced per kilo.', imageUrl: IMG_VEGETABLES, isFeatured: false, isPopular: false, basePrice: 45 },
    { id: 'prd-potato', name: 'Potato', categoryId: 'cat-vegetables', categoryName: 'Vegetables', unit: 'per kilo', description: 'Medium-to-large highland potatoes sorted for market retail.', imageUrl: IMG_VEGETABLES, isFeatured: true, isPopular: true, basePrice: 115 },
    { id: 'prd-onion', name: 'Onion', categoryId: 'cat-vegetables', categoryName: 'Vegetables', unit: 'per kilo', description: 'Dry-cured red onions sold across Bukidnon public markets.', imageUrl: IMG_VEGETABLES, isFeatured: false, isPopular: true, basePrice: 135 },
    { id: 'prd-pechay', name: 'Pechay', categoryId: 'cat-vegetables', categoryName: 'Vegetables', unit: 'per kilo', description: 'Fresh leafy native pechay bundled for daily market shoppers.', imageUrl: IMG_VEGETABLES, isFeatured: false, isPopular: false, basePrice: 60 },
    { id: 'prd-carrot', name: 'Carrot', categoryId: 'cat-carrots', categoryName: 'Carrots', unit: 'per kilo', description: 'Vibrant orange Bukidnon highland carrots washed and graded.', imageUrl: IMG_VEGETABLES, isFeatured: true, isPopular: true, basePrice: 95 },
    { id: 'prd-regular-rice', name: 'Regular Rice', categoryId: 'cat-rice', categoryName: 'Rice', unit: 'per kilo', description: 'Locally milled regular white rice suited for everyday household consumption.', imageUrl: IMG_RICE_CORN, isFeatured: false, isPopular: true, basePrice: 46 },
    { id: 'prd-wellmilled-rice', name: 'Well-Milled Rice', categoryId: 'cat-rice', categoryName: 'Rice', unit: 'per kilo', description: 'Clean well-milled Bukidnon rice with high head-rice recovery.', imageUrl: IMG_RICE_CORN, isFeatured: true, isPopular: true, basePrice: 52 },
    { id: 'prd-premium-rice', name: 'Premium Rice', categoryId: 'cat-rice', categoryName: 'Rice', unit: 'per kilo', description: 'Long-grain aromatic premium rice from Valencia and Maramag mills.', imageUrl: IMG_RICE_CORN, isFeatured: true, isPopular: false, basePrice: 58 },
    { id: 'prd-white-corn', name: 'White Corn', categoryId: 'cat-corn', categoryName: 'Corn', unit: 'per kilo', description: 'Milled white corn grits widely consumed as staple grain in Bukidnon.', imageUrl: IMG_RICE_CORN, isFeatured: true, isPopular: true, basePrice: 38 },
    { id: 'prd-yellow-corn', name: 'Yellow Corn', categoryId: 'cat-corn', categoryName: 'Corn', unit: 'per kilo', description: 'Dried yellow corn kernels for food processing and agricultural feed.', imageUrl: IMG_RICE_CORN, isFeatured: false, isPopular: false, basePrice: 32 },
    { id: 'prd-lakatan', name: 'Lakatan', categoryId: 'cat-bananas', categoryName: 'Bananas', unit: 'per kilo', description: 'Sweet, fragrant ripe Lakatan bananas grown in Bukidnon orchards.', imageUrl: IMG_BANANAS, isFeatured: true, isPopular: true, basePrice: 70 },
    { id: 'prd-latundan', name: 'Latundan', categoryId: 'cat-bananas', categoryName: 'Bananas', unit: 'per kilo', description: 'Soft, mildly sweet Latundan table bananas sold per kilo.', imageUrl: IMG_BANANAS, isFeatured: false, isPopular: false, basePrice: 54 },
    { id: 'prd-saba', name: 'Saba', categoryId: 'cat-bananas', categoryName: 'Bananas', unit: 'per kilo', description: 'Firm cooking Saba bananas widely used for local delicacies.', imageUrl: IMG_BANANAS, isFeatured: false, isPopular: true, basePrice: 42 },
  ];

  const products: Product[] = productDefs.map((p) => ({
    id: p.id,
    name: p.name,
    categoryId: p.categoryId,
    categoryName: p.categoryName,
    unit: p.unit,
    description: p.description,
    imageUrl: p.imageUrl,
    isAvailable: true,
    isFeatured: p.isFeatured,
    isPopular: p.isPopular,
    createdAt: '2026-10-01T08:00:00.000Z',
    updatedAt: now,
  }));

  // Deterministic realistic market variance across Bukidnon municipalities
  const marketOffsets: Record<string, number> = {
    'mkt-malaybalay': 0,
    'mkt-valencia': -2,
    'mkt-maramag': -3,
    'mkt-doncarlos': -1,
    'mkt-manolo': 3,
    'mkt-quezon': -2,
    'mkt-sanfernando': 2,
    'mkt-impasugong': -4,
    'mkt-sumilao': -3,
    'mkt-baungon': 4,
  };

  const marketPrices: MarketPrice[] = [];
  const statuses: PriceStatus[] = ['Price Increased', 'Stable Price', 'Price Decreased'];

  // Assign realistic demo prices across primary markets + ensure all 10 markets have coverage
  productDefs.forEach((prod, pIdx) => {
    // Cover 5-6 markets per product so every market has 8-10 products and total records stay crisp (~95 records)
    const selectedMarkets = markets.filter((_, mIdx) => (mIdx + pIdx) % 2 === 0 || mIdx < 2);
    selectedMarkets.forEach((mkt, idx) => {
      const offset = marketOffsets[mkt.id] ?? 0;
      const currentPrice = Math.max(15, prod.basePrice + offset + ((pIdx + idx) % 3) - 1);
      const status = statuses[(pIdx + idx) % statuses.length];
      const delta = status === 'Price Increased' ? 4 : status === 'Price Decreased' ? -4 : 0;
      const previousPrice = Math.max(12, currentPrice - delta);
      const minPrice = Math.max(10, currentPrice - 6);
      const maxPrice = currentPrice + 8;

      marketPrices.push({
        id: `mp-${prod.id}-${mkt.id}`,
        productId: prod.id,
        productName: prod.name,
        categoryId: prod.categoryId,
        categoryName: prod.categoryName,
        marketId: mkt.id,
        marketName: mkt.name,
        currentPrice,
        minPrice,
        maxPrice,
        previousPrice,
        unit: prod.unit,
        dateUpdated: '2026-12-08',
        priceStatus: status,
        verificationStatus: 'DEMO_DATA',
        verifiedBy: null,
        verifiedAt: null,
        updatedBy: 'System Demo Dataset',
        notes: 'Sample demonstration price for Bukidnon market monitoring preview.',
      });
    });
  });

  // Rich Daily (10 days), Weekly (6 weeks), Monthly (6 months) price history for key tracked crops
  const priceHistory: PriceHistoryEntry[] = [];
  const trackedProducts = [
    productDefs[0], // Cabbage
    productDefs[2], // Tomato
    productDefs[8], // Carrot
    productDefs[10], // Well-Milled Rice
    productDefs[12], // White Corn
    productDefs[14], // Lakatan
  ];

  const primaryMarkets = [markets[0], markets[1], markets[2], markets[4]]; // Malaybalay, Valencia, Maramag, Manolo Fortich

  const dailyDates = [
    '2026-11-30',
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    '2026-12-04',
    '2026-12-05',
    '2026-12-06',
    '2026-12-07',
    '2026-12-08',
    '2026-12-09',
  ];

  trackedProducts.forEach((prod, pIdx) => {
    primaryMarkets.forEach((mkt, mIdx) => {
      dailyDates.forEach((dateStr, dIdx) => {
        const wave = Math.round(Math.sin((dIdx + pIdx + mIdx) * 0.7) * 5);
        const price = Math.max(20, prod.basePrice + (marketOffsets[mkt.id] ?? 0) + wave);
        priceHistory.push({
          id: `ph-d-${prod.id}-${mkt.id}-${dIdx}`,
          productId: prod.id,
          productName: prod.name,
          categoryName: prod.categoryName,
          marketId: mkt.id,
          marketName: mkt.name,
          price,
          minPrice: price - 5,
          maxPrice: price + 6,
          unit: prod.unit,
          recordedDate: dateStr,
          periodType: 'daily',
          verificationStatus: 'DEMO_DATA',
          recordedBy: 'Sample Historical Dataset',
        });
      });

      const weeklyDates = [
        '2026-11-02',
        '2026-11-09',
        '2026-11-16',
        '2026-11-23',
        '2026-11-30',
        '2026-12-07',
      ];
      weeklyDates.forEach((dateStr, wIdx) => {
        const wave = Math.round(Math.cos((wIdx + pIdx) * 0.8) * 6);
        const price = Math.max(20, prod.basePrice + (marketOffsets[mkt.id] ?? 0) + wave);
        priceHistory.push({
          id: `ph-w-${prod.id}-${mkt.id}-${wIdx}`,
          productId: prod.id,
          productName: prod.name,
          categoryName: prod.categoryName,
          marketId: mkt.id,
          marketName: mkt.name,
          price,
          minPrice: price - 6,
          maxPrice: price + 7,
          unit: prod.unit,
          recordedDate: dateStr,
          periodType: 'weekly',
          verificationStatus: 'DEMO_DATA',
          recordedBy: 'Sample Historical Dataset',
        });
      });

      const monthlyDates = [
        '2026-07-15',
        '2026-08-15',
        '2026-09-15',
        '2026-10-15',
        '2026-11-15',
        '2026-12-08',
      ];
      monthlyDates.forEach((dateStr, moIdx) => {
        const trend = (moIdx - 2) * 2 + ((pIdx + mIdx) % 4);
        const price = Math.max(20, prod.basePrice + (marketOffsets[mkt.id] ?? 0) + trend);
        priceHistory.push({
          id: `ph-m-${prod.id}-${mkt.id}-${moIdx}`,
          productId: prod.id,
          productName: prod.name,
          categoryName: prod.categoryName,
          marketId: mkt.id,
          marketName: mkt.name,
          price,
          minPrice: price - 7,
          maxPrice: price + 8,
          unit: prod.unit,
          recordedDate: dateStr,
          periodType: 'monthly',
          verificationStatus: 'DEMO_DATA',
          recordedBy: 'Sample Historical Dataset',
        });
      });
    });
  });

  const productPosts: ProductPost[] = [
    {
      id: 'post-1',
      title: 'Highland Cabbage Supply Steady at Malaybalay City Public Market',
      productId: 'prd-cabbage',
      productName: 'Cabbage',
      categoryId: 'cat-vegetables',
      categoryName: 'Vegetables',
      marketId: 'mkt-malaybalay',
      marketName: 'Malaybalay City Public Market',
      price: 68,
      unit: 'per kilo',
      imageUrl: IMG_VEGETABLES,
      summary: 'Morning deliveries from Impasug-ong and Lantapan keep cabbage retail prices steady for buyers.',
      content:
        'Demo market bulletin: Highland cabbage harvests arriving at Malaybalay City Public Market remain well-supplied this week. Stallholders report steady wholesale boxes and clean outer leaves. Farmers are advised to compare Malaybalay and Valencia rates before scheduling transport.',
      status: 'published',
      verificationStatus: 'DEMO_DATA',
      authorName: 'Elena Villanueva (Market Administrator)',
      createdAt: '2026-12-07T07:30:00.000Z',
      updatedAt: '2026-12-08T07:30:00.000Z',
    },
    {
      id: 'post-2',
      title: 'Well-Milled Rice Availability Across Valencia & Maramag Markets',
      productId: 'prd-wellmilled-rice',
      productName: 'Well-Milled Rice',
      categoryId: 'cat-rice',
      categoryName: 'Rice',
      marketId: 'mkt-valencia',
      marketName: 'Valencia City Public Market',
      price: 50,
      unit: 'per kilo',
      imageUrl: IMG_RICE_CORN,
      summary: 'Retailers in Valencia City and Maramag maintain competitive per-kilo and per-sack rice rates.',
      content:
        'Demo market bulletin: Well-milled rice supply from local rice mills in Valencia City and Maramag remains healthy. Buyers comparing prices across southern Bukidnon markets can check per-kilo retail averages before purchasing.',
      status: 'published',
      verificationStatus: 'DEMO_DATA',
      authorName: 'Elena Villanueva (Market Administrator)',
      createdAt: '2026-12-06T09:00:00.000Z',
      updatedAt: '2026-12-08T09:00:00.000Z',
    },
    {
      id: 'post-3',
      title: 'Fresh Bukidnon Highland Carrots Graded for Retail Stalls',
      productId: 'prd-carrot',
      productName: 'Carrot',
      categoryId: 'cat-carrots',
      categoryName: 'Carrots',
      marketId: 'mkt-impasugong',
      marketName: 'Impasug-ong Public Market',
      price: 91,
      unit: 'per kilo',
      imageUrl: IMG_MARKET,
      summary: 'Direct farm-to-market carrot deliveries bring competitive retail prices in northern Bukidnon.',
      content:
        'Demo market bulletin: Newly harvested highland carrots from Impasug-ong and Sumilao are available in medium and large retail grades. Growers delivering directly to public market stalls help keep local prices transparent.',
      status: 'published',
      verificationStatus: 'DEMO_DATA',
      authorName: 'Elena Villanueva (Market Administrator)',
      createdAt: '2026-12-05T10:15:00.000Z',
      updatedAt: '2026-12-08T10:15:00.000Z',
    },
    {
      id: 'post-4',
      title: 'Lakatan Banana Harvest Update for Manolo Fortich & Malaybalay',
      productId: 'prd-lakatan',
      productName: 'Lakatan',
      categoryId: 'cat-bananas',
      categoryName: 'Bananas',
      marketId: 'mkt-manolo',
      marketName: 'Manolo Fortich Public Market',
      price: 73,
      unit: 'per kilo',
      imageUrl: IMG_BANANAS,
      summary: 'Consistent orchard harvests support steady Lakatan, Latundan, and Saba banana prices.',
      content:
        'Demo market bulletin: Banana growers across Bukidnon report consistent weekly bunches of Lakatan, Latundan, and Saba entering Manolo Fortich and Malaybalay public markets.',
      status: 'published',
      verificationStatus: 'DEMO_DATA',
      authorName: 'Elena Villanueva (Market Administrator)',
      createdAt: '2026-12-04T14:20:00.000Z',
      updatedAt: '2026-12-08T14:20:00.000Z',
    },
  ];

  const priceSubmissions: PriceSubmission[] = [
    {
      id: 'sub-1',
      userId: 'usr-farmer-1',
      userName: 'Mateo Magbanua',
      userType: 'farmer',
      productId: 'prd-carrot',
      productName: 'Carrot',
      marketId: 'mkt-malaybalay',
      marketName: 'Malaybalay City Public Market',
      suggestedPrice: 92,
      minPrice: 86,
      maxPrice: 98,
      unit: 'per kilo',
      observedDate: '2026-12-09',
      notes: 'Morning stall survey at Malaybalay Public Market Vegetable Section.',
      status: 'pending',
      adminNote: '',
      reviewedBy: null,
      reviewedAt: null,
      createdAt: '2026-12-09T06:45:00.000Z',
    },
    {
      id: 'sub-2',
      userId: 'usr-buyer-1',
      userName: 'Clarissa Dalisay',
      userType: 'consumer',
      productId: 'prd-tomato',
      productName: 'Tomato',
      marketId: 'mkt-valencia',
      marketName: 'Valencia City Public Market',
      suggestedPrice: 80,
      minPrice: 75,
      maxPrice: 85,
      unit: 'per kilo',
      observedDate: '2026-12-08',
      notes: 'Observed at Valencia City Public Market main produce row.',
      status: 'pending',
      adminNote: '',
      reviewedBy: null,
      reviewedAt: null,
      createdAt: '2026-12-08T15:10:00.000Z',
    },
  ];

  const activityLogs: ActivityLog[] = [
    {
      id: 'act-1',
      userId: 'usr-farmer-1',
      userName: 'Mateo Magbanua',
      userRole: 'user',
      action: 'Submitted Suggested Price',
      details: 'Suggested ₱92/kg for Carrot at Malaybalay City Public Market',
      timestamp: '2026-12-09T06:45:00.000Z',
    },
    {
      id: 'act-2',
      userId: 'usr-buyer-1',
      userName: 'Clarissa Dalisay',
      userRole: 'user',
      action: 'Submitted Suggested Price',
      details: 'Suggested ₱80/kg for Tomato at Valencia City Public Market',
      timestamp: '2026-12-08T15:10:00.000Z',
    },
    {
      id: 'act-3',
      userId: 'usr-admin-1',
      userName: 'Elena Villanueva (Market Administrator)',
      userRole: 'admin',
      action: 'Published Market Bulletin',
      details: 'Published post: Highland Cabbage Supply Steady at Malaybalay City Public Market',
      timestamp: '2026-12-08T07:30:00.000Z',
    },
  ];

  const contactMessages: ContactMessage[] = [];

  return {
    users,
    categories,
    markets,
    products,
    marketPrices,
    priceHistory,
    productPosts,
    priceSubmissions,
    activityLogs,
    contactMessages,
  };
}
