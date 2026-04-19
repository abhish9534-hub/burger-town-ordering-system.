import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Backend Seeding Route
  app.post('/api/admin/seed', async (req, res) => {
    try {
      const { serverDb } = await import('./server/db');
      const { collection, addDoc, getDocs, query, where, serverTimestamp } = await import('firebase/firestore');

      const menuRef = collection(serverDb, 'menu');
      const couponRef = collection(serverDb, 'coupons');

      // 1. Seed Menu
      const initialMenu = [
        { name: "The Town Original", category: "Burgers", price: 12, rating: 4.9, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800", description: "Signature double-wagyu patty, aged cheddar, heirloom tomato, secret city sauce.", isVeg: false, isSpicy: false, popular: true },
        { name: "Bourbon Glazed Pride", category: "Burgers", price: 17, rating: 5.0, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800", description: "Bourbon-glazed patty with caramelized pears and gorgonzola.", isVeg: false, isSpicy: false, popular: true },
        { name: "Truffle Parmesan Fries", category: "Fries", price: 7, rating: 4.9, image: "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=800", description: "Hand-cut Idaho potatoes, white truffle oil, fresh parmesan, parsley dust.", isVeg: true, isSpicy: false, popular: true },
        { name: "Atomic Buffalo Fries", category: "Fries", price: 10, rating: 4.8, image: "https://images.unsplash.com/photo-1585109649139-366815a0d713?w=800", description: "Ghost pepper infused hot sauce, ranch drizzle, and blue cheese crumbles.", isVeg: true, isSpicy: true, popular: true },
        { name: "Bourbon Vanilla Shake", category: "Drinks", price: 8, rating: 4.9, image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=800", description: "Hand-spun Tahitian vanilla ice cream, bourbon reduction flare.", isVeg: true, isSpicy: false, popular: true },
        { name: "Salted Caramel Pecan", category: "Desserts", price: 11, rating: 5.0, image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800", description: "Artisan vanilla ice cream topped with sea salt caramel and roasted pecans.", isVeg: true, isSpicy: false, popular: true }
      ];

      const currentMenu = await getDocs(menuRef);
      const existingNames = new Set(currentMenu.docs.map(doc => doc.data().name));

      let itemsAdded = 0;
      for (const item of initialMenu) {
        if (!existingNames.has(item.name)) {
          await addDoc(menuRef, { ...item, createdAt: serverTimestamp() });
          itemsAdded++;
        }
      }

      // 2. Seed Coupons
      const initialCoupons = [
        { code: "BACKEND30", discount: 30, isActive: true, expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString() },
        { code: "CHICAGOLOVE", discount: 25, isActive: true, expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() }
      ];

      const currentCoupons = await getDocs(couponRef);
      const existingCodes = new Set(currentCoupons.docs.map(doc => doc.data().code));
      
      let couponsAdded = 0;
      for (const coupon of initialCoupons) {
        if (!existingCodes.has(coupon.code)) {
          await addDoc(couponRef, { ...coupon, createdAt: serverTimestamp() });
          couponsAdded++;
        }
      }

      res.json({ 
        success: true, 
        message: 'Backend seeding complete', 
        details: { itemsAdded, couponsAdded } 
      });
    } catch (error) {
      console.error('Seeding error:', error);
      res.status(500).json({ success: false, error: String(error) });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
