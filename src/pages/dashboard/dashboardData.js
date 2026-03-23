// ─── Realistic demo data for Seller Dashboard ────────────────────────────────

export const STATS = [
  { id: 'revenue',  label: 'Total Revenue',   value: 284750, prefix: '₹', suffix: '',  icon: '💰', color: '#7c3aed', delta: '+18.4%', deltaUp: true },
  { id: 'orders',   label: 'Total Orders',    value: 1247,   prefix: '',  suffix: '',  icon: '📦', color: '#2563eb', delta: '+12.1%', deltaUp: true },
  { id: 'products', label: 'Live Products',   value: 38,     prefix: '',  suffix: '',  icon: '🛍️', color: '#059669', delta: '+5',     deltaUp: true },
  { id: 'viewers',  label: 'Live Viewers',    value: 3842,   prefix: '',  suffix: '',  icon: '👁️', color: '#d97706', delta: '+231',   deltaUp: true },
];

// 30-day sales trend
export const DAILY_SALES = (() => {
  const base = [18000,22000,17500,31000,28000,24500,19000,35000,41000,38000,
                29000,33000,27000,45000,42000,38500,31000,29000,36000,48000,
                44000,39000,35000,41000,37000,43000,50000,46000,38000,52000];
  const days = ['Mar 1','Mar 3','Mar 5','Mar 7','Mar 9','Mar 11','Mar 13','Mar 15',
                'Mar 17','Mar 19','Mar 21','Mar 23','Mar 25','Mar 27','Mar 29','Mar 31',
                'Apr 2','Apr 4','Apr 6','Apr 8','Apr 10','Apr 12','Apr 14','Apr 16',
                'Apr 18','Apr 20','Apr 22','Apr 24','Apr 26','Apr 28'];
  return base.map((sales, i) => ({ day: days[i], sales, orders: Math.round(sales / 220) }));
})();

// Weekly comparison (last 8 weeks)
export const WEEKLY_ORDERS = [
  { week: 'W1', orders: 142, revenue: 31240 },
  { week: 'W2', orders: 168, revenue: 36960 },
  { week: 'W3', orders: 155, revenue: 34100 },
  { week: 'W4', orders: 201, revenue: 44220 },
  { week: 'W5', orders: 189, revenue: 41580 },
  { week: 'W6', orders: 224, revenue: 49280 },
  { week: 'W7', orders: 198, revenue: 43560 },
  { week: 'W8', orders: 247, revenue: 54340 },
];

// Monthly revenue (last 6 months)
export const MONTHLY_REVENUE = [
  { month: 'Nov', revenue: 142000, target: 130000 },
  { month: 'Dec', revenue: 198000, target: 160000 },
  { month: 'Jan', revenue: 167000, target: 170000 },
  { month: 'Feb', revenue: 221000, target: 190000 },
  { month: 'Mar', revenue: 256000, target: 220000 },
  { month: 'Apr', revenue: 284750, target: 260000 },
];

// Product performance
export const PRODUCTS = [
  { id: 1, name: 'Aviator Pro Frames',    category: 'Eyewear',    views: 8420, clicks: 2310, purchases: 342, revenue: 75240, trend: 'up',   ar: true  },
  { id: 2, name: 'Nordic Lounge Chair',   category: 'Furniture',  views: 6180, clicks: 1840, purchases: 218, revenue: 65182, trend: 'up',   ar: false },
  { id: 3, name: 'Cloud Modular Sofa',    category: 'Furniture',  views: 5940, clicks: 1620, purchases: 196, revenue: 146804,trend: 'up',   ar: false },
  { id: 4, name: 'Aura Smart Lamp',       category: 'Lighting',   views: 4320, clicks: 980,  purchases: 154, revenue: 13706, trend: 'up',   ar: false },
  { id: 5, name: 'Retro Round Glasses',   category: 'Eyewear',    views: 3870, clicks: 820,  purchases: 98,  revenue: 14700, trend: 'down', ar: true  },
  { id: 6, name: 'Arc Standing Mirror',   category: 'Decor',      views: 2940, clicks: 610,  purchases: 72,  revenue: 12888, trend: 'down', ar: false },
  { id: 7, name: 'Linear Side Table',     category: 'Furniture',  views: 2210, clicks: 490,  purchases: 61,  revenue: 7869,  trend: 'flat', ar: false },
  { id: 8, name: 'Glass Brew Set',        category: 'Kitchen',    views: 1840, clicks: 380,  purchases: 44,  revenue: 2816,  trend: 'down', ar: false },
];

// Orders
export const ORDERS = [
  { id: '#WB-4821', user: 'Priya S.',    product: 'Aviator Pro Frames',  price: 2200,  status: 'Delivered', date: 'Apr 28' },
  { id: '#WB-4820', user: 'Rahul M.',    product: 'Cloud Modular Sofa',  price: 74900, status: 'Delivered', date: 'Apr 28' },
  { id: '#WB-4819', user: 'Ananya K.',   product: 'Nordic Lounge Chair', price: 29900, status: 'Pending',   date: 'Apr 27' },
  { id: '#WB-4818', user: 'Vikram T.',   product: 'Aura Smart Lamp',     price: 8900,  status: 'Delivered', date: 'Apr 27' },
  { id: '#WB-4817', user: 'Sneha R.',    product: 'Retro Round Glasses', price: 1500,  status: 'Pending',   date: 'Apr 26' },
  { id: '#WB-4816', user: 'Arjun P.',    product: 'Arc Standing Mirror', price: 17900, status: 'Delivered', date: 'Apr 26' },
  { id: '#WB-4815', user: 'Meera J.',    product: 'Linear Side Table',   price: 12900, status: 'Delivered', date: 'Apr 25' },
  { id: '#WB-4814', user: 'Karan D.',    product: 'Glass Brew Set',      price: 6400,  status: 'Pending',   date: 'Apr 25' },
  { id: '#WB-4813', user: 'Divya N.',    product: 'Aviator Pro Frames',  price: 2200,  status: 'Delivered', date: 'Apr 24' },
  { id: '#WB-4812', user: 'Rohan S.',    product: 'Cloud Modular Sofa',  price: 74900, status: 'Delivered', date: 'Apr 24' },
];

// Engagement metrics
export const ENGAGEMENT = [
  { label: 'AR Try-Ons',        value: 2841, icon: '🥽', color: '#7c3aed', max: 5000 },
  { label: 'Avg. Session',      value: 4.8,  icon: '⏱️', color: '#2563eb', max: 10,   suffix: 'min' },
  { label: 'Chat Messages',     value: 18420, icon: '💬', color: '#059669', max: 30000 },
  { label: 'Live Reactions',    value: 9340,  icon: '❤️', color: '#dc2626', max: 15000 },
];

// Category breakdown (for donut / bar)
export const CATEGORIES = [
  { name: 'Eyewear',   value: 34, color: '#7c3aed' },
  { name: 'Furniture', value: 28, color: '#2563eb' },
  { name: 'Lighting',  value: 16, color: '#059669' },
  { name: 'Decor',     value: 12, color: '#d97706' },
  { name: 'Kitchen',   value: 10, color: '#db2777' },
];
