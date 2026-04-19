import { useParams, BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Menu as MenuIcon, LayoutDashboard, LogOut, Search, MapPin, Clock, Star, Flame, Salad, Plus, Minus, Trash2, ChevronRight, CheckCircle2, Package, Truck, Utensils, Award, RefreshCw } from 'lucide-react';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { CartProvider, useCart } from './lib/CartContext';
import React, { useEffect, useState } from 'react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, getDocs, getDoc, where, limit, orderBy } from 'firebase/firestore';
import { db } from './lib/firebase';
import { MenuItem, Order, Coupon } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { getMealRecommendations } from './lib/gemini';

// --- Components ---

function Navbar() {
  const { user, profile, login, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-border-main">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center transition-transform">
            <Flame className="text-white w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-text-main">BURGER<span className="text-primary font-black">TOWN</span></span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-[13px] font-semibold text-text-muted uppercase tracking-wider">
          <Link to="/menu" className="hover:text-primary transition-colors">Menu</Link>
          <Link to="/tracking" className="hover:text-primary transition-colors">Track Order</Link>
          {profile?.role === 'admin' && (
            <Link to="/admin" className="text-primary hover:text-primary-dark">Admin</Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          <Link to="/cart" className="relative p-2 hover:bg-app-bg rounded-lg transition-colors">
            <ShoppingBag className="w-5 h-5 text-text-main" />
            {totalItems > 0 && (
              <span className="absolute top-1 right-1 bg-primary text-white text-[9px] font-extrabold w-4 h-4 flex items-center justify-center rounded-sm">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/dashboard" className="w-9 h-9 rounded-lg overflow-hidden border border-border-main">
                <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} alt="User" referrerPolicy="no-referrer" />
              </Link>
              <button onClick={() => { logout(); navigate('/'); }} className="p-2 text-text-muted hover:text-red-500 transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button
              onClick={login}
              className="px-4 py-2 bg-text-main text-white text-xs font-bold rounded-lg hover:bg-black transition-all uppercase tracking-widest"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

// --- Pages ---

function Home() {
  const [popularItems, setPopularItems] = useState<MenuItem[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, 'menu'), where('popular', '==', true), limit(4));
    const unsub = onSnapshot(q, (snapshot) => {
      setPopularItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem)));
    });
    return unsub;
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="bg-white border-b border-border-main py-16">
        <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 text-success-main text-xs font-extrabold uppercase tracking-widest">
              <span className="w-2 h-2 bg-success-main rounded-full animate-pulse" />
              Store Open: 10AM - 11PM
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-text-main leading-tight tracking-tight">
              WORLD-CLASS BURGERS<br />BUILT IN <span className="text-primary">CHICAGO</span>
            </h1>
            <p className="text-base text-text-muted max-w-lg leading-relaxed">
              Premium beef, artisanal buns, and local ingredients. Experience the town's most refined burger selection, available for quick pickup.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={() => navigate('/menu')}
                className="pro-btn-primary px-8 py-3.5 flex items-center justify-center gap-2 group uppercase text-sm tracking-widest"
              >
                View Menu <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => navigate('/story')}
                className="px-8 py-3.5 bg-white border border-border-main text-text-main font-bold rounded-lg hover:bg-app-bg transition-all uppercase text-sm tracking-widest"
              >
                Our Story
              </button>
            </div>
          </motion.div>

          <div className="relative h-[400px] rounded-2xl overflow-hidden border border-border-main shadow-lg">
            <img
              src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=1000"
              alt="Hero Burger"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-8">
              <div className="text-white font-black text-2xl uppercase tracking-tighter">SINCE 1998</div>
              <p className="text-white/70 text-sm font-medium">Chicago's favorite neighborhood burger joint.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Items */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8 border-b border-border-main pb-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-text-main">SIGNATURE SELECTIONS</h2>
          <Link to="/menu" className="text-primary text-sm font-bold uppercase tracking-widest hover:underline">
            View All
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularItems.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Quality Panel */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-sidebar-bg rounded-2xl overflow-hidden flex flex-col lg:flex-row border border-border-main">
          <div className="flex-1 p-12 space-y-8">
            <h2 className="text-4xl font-extrabold text-white leading-tight uppercase tracking-tight">Quality You Can<br /><span className="text-primary">Always</span> Trust</h2>
            <p className="text-white/60 text-base leading-relaxed max-w-md italic font-light">"Our mission is to bring professional culinary standards to the classic American burger house."</p>
            <div className="grid grid-cols-2 gap-8 pt-4">
              <div className="space-y-2">
                <div className="text-primary font-black uppercase text-[10px] tracking-widest">01 / Prep</div>
                <h4 className="text-white font-bold text-sm">FRESH DAILY</h4>
                <p className="text-white/40 text-xs">Patties ground every morning at 6AM.</p>
              </div>
              <div className="space-y-2">
                <div className="text-primary font-black uppercase text-[10px] tracking-widest">02 / Local</div>
                <h4 className="text-white font-bold text-sm">SOURCE ROOTS</h4>
                <p className="text-white/40 text-xs">Vegetables sourced from Illinois farmers.</p>
              </div>
            </div>
          </div>
          <div className="lg:w-1/2 h-80 lg:h-auto border-l border-white/10">
            <img 
              src="https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&q=80&w=1000" 
              alt="Quality"
              className="w-full h-full object-cover grayscale-[0.2]"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 grid md:grid-cols-3 gap-6 text-center">
        <div className="pro-card p-12 space-y-6 group hover:translate-y-[-4px] transition-transform duration-300">
          <div className="w-16 h-16 bg-app-bg border border-border-main rounded-[2rem] flex items-center justify-center mx-auto transition-colors group-hover:border-primary">
            <Award className="w-7 h-7 text-primary" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-black text-text-main uppercase tracking-[0.2em]">Loyalty Rewards</h3>
            <p className="text-text-muted text-xs leading-relaxed font-medium">Earn points on every gourmet selection. Redemptions available for exclusive digital vouchers.</p>
          </div>
        </div>
        <div className="pro-card p-12 space-y-6 group hover:translate-y-[-4px] transition-transform duration-300">
          <div className="w-16 h-16 bg-app-bg border border-border-main rounded-[2rem] flex items-center justify-center mx-auto transition-colors group-hover:border-primary">
            <MapPin className="w-7 h-7 text-primary" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-black text-text-main uppercase tracking-[0.2em]">Strategic Location</h3>
            <p className="text-text-muted text-xs leading-relaxed font-medium">Located in the heart of Chicago's culinary Row. Seamless pickup with designated professional parking.</p>
          </div>
        </div>
        <div className="pro-card p-12 space-y-6 group hover:translate-y-[-4px] transition-transform duration-300">
          <div className="w-16 h-16 bg-app-bg border border-border-main rounded-[2rem] flex items-center justify-center mx-auto transition-colors group-hover:border-primary">
            <Package className="w-7 h-7 text-primary" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-black text-text-main uppercase tracking-[0.2em]">Sustainable Ethos</h3>
            <p className="text-text-muted text-xs leading-relaxed font-medium">utilizing 100% biodegradable ecosystem-compliant packaging. Performance with a conscience.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function MenuItemCard({ item }: { item: MenuItem; key?: string }) {
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = () => {
    setIsAdding(true);
    addItem(item);
    setTimeout(() => setIsAdding(false), 1000);
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="pro-card p-4 space-y-4 group"
    >
      <div className="aspect-[4/3] rounded-lg overflow-hidden bg-app-bg relative">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-2 right-2 flex gap-1.5">
          {item.isVeg && <div className="bg-white/95 backdrop-blur-sm p-1.5 rounded-md shadow-sm border border-border-main/20"><Salad className="w-3 h-3 text-success-main" /></div>}
          {item.isSpicy && <div className="bg-white/95 backdrop-blur-sm p-1.5 rounded-md shadow-sm border border-border-main/20"><Flame className="w-3 h-3 text-red-700" /></div>}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-primary">{item.category}</span>
          <div className="flex items-center gap-1 text-[10px] font-bold text-amber-700">
            <Star className="w-3 h-3 fill-amber-700" /> {item.rating}
          </div>
        </div>
        <h3 className="text-base font-extrabold text-text-main group-hover:text-primary transition-colors tracking-tight uppercase">{item.name}</h3>
        <p className="text-text-muted text-xs line-clamp-2 leading-relaxed h-8 font-medium">{item.description}</p>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border-main">
        <span className="text-lg font-bold text-text-main">${item.price.toFixed(2)}</span>
        <button
          onClick={handleAdd}
          disabled={isAdding}
          className={cn(
            "px-4 py-2 pro-btn-primary text-[10px] font-bold uppercase tracking-wider",
            isAdding && "bg-success-main hover:bg-success-main"
          )}
        >
          {isAdding ? <CheckCircle2 className="w-4 h-4" /> : 'Add to Order'}
        </button>
      </div>
    </motion.div>
  );
}

function Menu() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [filter, setFilter] = useState('All');
  const [dietaryFilter, setDietaryFilter] = useState<'All' | 'Veg' | 'Non-Veg'>('All');
  const [search, setSearch] = useState('');
  const categories = ['All', 'Burgers', 'Fries', 'Drinks', 'Combos', 'Desserts'];

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'menu'), (snapshot) => {
      setMenu(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem)));
    });
    return unsub;
  }, []);

  const filtered = menu.filter(item => {
    const matchesCategory = filter === 'All' || item.category === filter;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesDietary = dietaryFilter === 'All' || 
      (dietaryFilter === 'Veg' ? item.isVeg : !item.isVeg);
    return matchesCategory && matchesSearch && matchesDietary;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 space-y-12 min-h-[60vh]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-border-main pb-8">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tight text-text-main uppercase">Menu Explorations</h1>
          <p className="text-text-muted text-sm font-medium">Find your favorite gourmet burger or try a new combo.</p>
        </div>
        
        <div className="flex flex-col gap-4 w-full md:w-auto">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
              <input
                type="text"
                placeholder="Filter menu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-border-main rounded-lg text-sm text-text-main focus:ring-1 focus:ring-primary outline-none transition-all"
              />
            </div>
            <div className="flex gap-1 p-1 bg-white border border-border-main rounded-lg overflow-x-auto no-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={cn(
                    "px-4 py-2 rounded-md text-[11px] font-bold transition-all whitespace-nowrap uppercase tracking-wider",
                    filter === cat ? "bg-app-bg text-text-main" : "text-text-muted hover:text-text-main"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex gap-4 items-center">
            <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Dietary Preference:</span>
            <div className="flex gap-1 p-1 bg-white border border-border-main rounded-lg">
              {(['All', 'Veg', 'Non-Veg'] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setDietaryFilter(type)}
                  className={cn(
                    "px-4 py-2 rounded-md text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                    dietaryFilter === type ? "bg-app-bg text-text-main" : "text-text-muted hover:text-text-main"
                  )}
                >
                  {type === 'Veg' && <Salad className="w-3 h-3 text-success-main" />}
                  {type === 'Non-Veg' && <Flame className="w-3 h-3 text-primary" />}
                  {type === 'All' ? 'Everything' : type === 'Veg' ? 'Vegetarian' : 'Non-Veg'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map(item => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="py-24 pro-card text-center space-y-6">
          <div className="w-16 h-16 bg-app-bg rounded-2xl flex items-center justify-center mx-auto border border-border-main text-border-main">
            <Search className="w-8 h-8" />
          </div>
          <p className="text-text-muted font-bold uppercase tracking-widest text-xs">No matching gourmet items found</p>
          {profile?.email === 'abhish9534@gmail.com' && menu.length === 0 && (
            <button 
              onClick={() => navigate('/admin')}
              className="pro-btn-secondary px-8 py-3 text-[10px] font-black uppercase tracking-widest mx-auto block"
            >
              Seed App with Sample Data
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Cart() {
  const { items, removeItem, updateQuantity, subtotal, addItem } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const navigate = useNavigate();
  const tax = subtotal * 0.1;
  const total = subtotal + tax - discount;

  useEffect(() => {
    const q = query(collection(db, 'menu'));
    const unsub = onSnapshot(q, (snapshot) => {
      setMenu(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem)));
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (items.length > 0 && menu.length > 0) {
      const menuNames = menu.map(m => m.name);
      const cartNames = items.map(i => i.name);
      getMealRecommendations(menuNames, cartNames).then(setRecommendations);
    } else {
      setRecommendations([]);
    }
  }, [items.length, menu.length]);

  const handleRecAdd = (name: string) => {
    const item = menu.find(m => m.name === name);
    if (item) {
      addItem(item);
    }
  };

  const applyCoupon = async () => {
    const q = query(collection(db, 'coupons'), where('code', '==', couponCode.toUpperCase()), where('isActive', '==', true));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const coupon = snap.docs[0].data() as Coupon;
      setDiscount((subtotal * coupon.discount) / 100);
      alert('Coupon Applied!');
    } else {
      alert('Invalid Coupon');
      setDiscount(0);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-32 text-center space-y-8">
        <div className="w-20 h-20 bg-white border border-border-main rounded-2xl flex items-center justify-center mx-auto shadow-sm">
          <ShoppingBag className="w-10 h-10 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-text-main tracking-tighter uppercase">Cart Empty</h2>
          <p className="text-text-muted font-medium">Add some world-class burgers to start your feast.</p>
        </div>
        <button onClick={() => navigate('/menu')} className="pro-btn-primary px-10 py-4 flex items-center justify-center mx-auto gap-3 text-sm uppercase tracking-widest">
          Explore Menu <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 grid lg:grid-cols-3 gap-12">
      <div className="lg:col-span-2 space-y-8">
        <div className="flex items-end justify-between border-b border-border-main pb-6">
          <h1 className="text-4xl font-black text-text-main tracking-tighter uppercase">Order Overview</h1>
          <span className="text-text-muted font-bold uppercase tracking-widest text-[10px] mb-1">{items.length} ITEMS SELECTED</span>
        </div>

        <div className="space-y-4">
          {items.map(item => (
            <motion.div layout key={item.id} className="flex gap-6 p-4 pro-card group">
              <div className="w-24 h-24 rounded-lg overflow-hidden bg-app-bg border border-border-main">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="flex-1 flex flex-col justify-between py-1">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-extrabold text-text-main uppercase tracking-tight">{item.name}</h3>
                    <p className="text-xs text-text-muted font-bold">${item.price.toFixed(2)}</p>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="p-2 text-text-muted hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-4 bg-app-bg px-3 py-1.5 rounded-lg border border-border-main">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="text-primary hover:scale-110 transition-transform"><Minus className="w-3.5 h-3.5" /></button>
                    <span className="text-xs font-black w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="text-primary hover:scale-110 transition-transform"><Plus className="w-3.5 h-3.5" /></button>
                  </div>
                  <span className="text-sm font-black text-text-main ml-auto tracking-tight">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {recommendations.length > 0 && (
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-text-main flex items-center gap-2 uppercase tracking-widest border-l-4 border-primary pl-4">
                Chef's Pairings
              </h3>
              <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-orange-50 px-2 py-0.5 rounded">AI Powered</span>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {recommendations.map(name => (
                <div 
                  key={name} 
                  onClick={() => handleRecAdd(name)}
                  className="p-4 bg-white border border-border-main rounded-xl text-xs font-bold text-text-main flex items-center justify-between group cursor-pointer hover:border-primary hover:bg-orange-50/10 transition-all active:scale-95"
                >
                  <span className="line-clamp-1">{name}</span>
                  <Plus className="w-4 h-4 text-primary group-hover:scale-125 transition-transform shrink-0 ml-2" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-8">
        <div className="pro-card p-8 space-y-8">
          <h2 className="text-xl font-black tracking-tight text-text-main uppercase border-b border-border-main pb-4">SUMMARY</h2>
          
          <div className="space-y-4">
            <div className="flex justify-between text-text-muted text-[11px] font-bold uppercase tracking-widest">
              <span>Subtotal</span>
              <span className="text-text-main font-black">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-text-muted text-[11px] font-bold uppercase tracking-widest">
              <span>Sales Tax (10%)</span>
              <span className="text-text-main font-black">${tax.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-success-main text-[11px] font-bold uppercase tracking-widest">
                <span>Discount</span>
                <span className="font-black">-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="h-px bg-border-main my-2" />
            <div className="flex justify-between items-end">
              <span className="text-sm font-extrabold uppercase tracking-widest">Grand Total</span>
              <span className="text-3xl font-black text-text-main tracking-tighter">${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="relative">
              <input
                type="text"
                placeholder="PROMO CODE"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="w-full bg-app-bg border border-border-main rounded-lg px-4 py-3 text-xs font-bold placeholder:text-text-muted focus:ring-1 focus:ring-primary outline-none uppercase"
              />
              <button onClick={applyCoupon} className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-text-main text-white px-3 py-1.5 rounded-md text-[9px] font-black hover:bg-black transition-all">APPLY</button>
            </div>
            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-4 pro-btn-secondary text-sm tracking-[0.2em] uppercase font-black shadow-lg shadow-gray-100"
            >
              PROCEED TO CHECKOUT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.displayName || '',
    phone: '',
    pickupTime: 'ASAP',
    paymentMethod: 'Cash on Pickup' as const
  });

  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert('Please sign in first');
    setLoading(true);

    try {
      const orderData = {
        orderId: `BT${Date.now().toString().slice(-6)}`,
        customerId: user.uid,
        customerName: form.name,
        customerPhone: form.phone,
        items: items.map(i => ({ itemId: i.id, name: i.name, price: i.price, quantity: i.quantity })),
        subtotal,
        tax,
        discount: 0,
        total,
        status: 'Order Received',
        pickupTime: form.pickupTime,
        paymentMethod: form.paymentMethod,
        paymentStatus: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'orders'), orderData);
      clearCart();
      navigate(`/tracking/${docRef.id}`);
    } catch (err) {
      console.error(err);
      alert('Order failed!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-12">
      <div className="space-y-2 border-b border-border-main pb-6">
        <h1 className="text-4xl font-extrabold text-text-main tracking-tight uppercase">Checkout Details</h1>
        <p className="text-text-muted text-sm font-medium italic">Complete your selection for professional preparation.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-12">
        <div className="space-y-10">
          <div className="space-y-6">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary">01 / Recipient</h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-text-muted px-1">Full Name</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-4 py-3 bg-white border border-border-main rounded-lg outline-none focus:ring-1 focus:ring-primary text-sm font-medium" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-text-muted px-1">Phone Number</label>
                <input required type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-4 py-3 bg-white border border-border-main rounded-lg outline-none focus:ring-1 focus:ring-primary text-sm font-medium" />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary">02 / Logistics</h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-text-muted px-1">Pickup Time</label>
                <select value={form.pickupTime} onChange={e => setForm({...form, pickupTime: e.target.value})} className="w-full px-4 py-3 bg-white border border-border-main rounded-lg outline-none focus:ring-1 focus:ring-primary text-sm font-bold appearance-none">
                  <option>ASAP (15-20 mins)</option>
                  <option>In 30 mins</option>
                  <option>In 1 hour</option>
                  <option>Evening (7:00 PM)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-text-muted px-1">Payment Method</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className={cn("p-4 border rounded-lg cursor-pointer transition-all flex items-center gap-3", form.paymentMethod === 'Cash on Pickup' ? "border-primary bg-primary/5 text-primary" : "border-border-main hover:border-text-muted text-text-muted")}>
                    <input type="radio" className="hidden" name="payment" onChange={() => setForm({...form, paymentMethod: 'Cash on Pickup'})} checked={form.paymentMethod === 'Cash on Pickup'} />
                    <Clock className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase">Cash</span>
                  </label>
                  <label className={cn("p-4 border rounded-lg cursor-pointer transition-all flex items-center gap-3", form.paymentMethod === 'Online Payment' ? "border-primary bg-primary/5 text-primary" : "border-border-main hover:border-text-muted text-text-muted")}>
                    <input type="radio" className="hidden" name="payment" onChange={() => setForm({...form, paymentMethod: 'Online Payment'})} checked={form.paymentMethod === 'Online Payment'} />
                    <Package className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase">Online</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="pro-card p-10 space-y-8">
            <h3 className="text-xl font-black tracking-tight text-text-main uppercase border-b border-border-main pb-4">ORDER LIST</h3>
            <div className="space-y-3 max-h-72 overflow-y-auto no-scrollbar">
              {items.map(i => (
                <div key={i.id} className="flex justify-between items-center text-xs font-bold border-b border-border-main pb-4 last:border-0">
                  <div className="flex gap-3 items-center">
                    <span className="text-primary font-black">{i.quantity}x</span>
                    <span className="uppercase text-text-main tracking-tight">{i.name}</span>
                  </div>
                  <span className="text-text-muted">${(i.price * i.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-4 pt-6 border-t border-border-main">
              <div className="flex justify-between text-base font-bold uppercase tracking-widest text-text-muted">
                <span>Sum</span>
                <span className="text-text-main">${total.toFixed(2)}</span>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-5 pro-btn-secondary text-[13px] font-black tracking-[0.2em] uppercase disabled:opacity-50"
              >
                {loading ? 'PROCESSING...' : 'CONFIRM ORDER'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

function Tracking() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [searchId, setSearchId] = useState(id || '');
  const [loading, setLoading] = useState(false);

  const steps = ['Order Received', 'Preparing', 'Ready for Pickup', 'Completed'];
  const currentStep = order ? steps.indexOf(order.status) : -1;

  const fetchOrder = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!searchId) return;
    setLoading(true);
    try {
      const q = query(collection(db, 'orders'), where('orderId', '==', searchId.toUpperCase()));
      const snap = await getDocs(q);
      if (!snap.empty) {
        setOrder({ id: snap.docs[0].id, ...snap.docs[0].data() } as Order);
      } else {
        const docSnap = await getDoc(doc(db, 'orders', searchId));
        if (docSnap.exists()) {
          setOrder({ id: docSnap.id, ...docSnap.data() } as Order);
        } else {
          alert('Order not found');
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchOrder();
  }, [id]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-20 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-black text-text-main tracking-tighter uppercase leading-none">REAL-TIME TRACKING</h1>
        <p className="text-text-muted text-sm font-medium">Monitor your gourmet preparation in real-time.</p>
      </div>

      <form onSubmit={fetchOrder} className="relative max-w-md mx-auto">
        <input
          type="text"
          placeholder="ENTER ORDER ID (e.g. BT123456)"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          className="w-full pl-6 pr-32 py-4 bg-white border border-border-main rounded-xl text-xs font-black placeholder:text-text-muted outline-none focus:ring-1 focus:ring-primary uppercase tracking-widest"
        />
        <button disabled={loading} className="absolute right-2 top-1/2 -translate-y-1/2 bg-text-main text-white px-6 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all">
          {loading ? '...' : 'Track'}
        </button>
      </form>

      {order && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="pro-card overflow-hidden">
          <div className="p-8 border-b border-border-main bg-white flex justify-between items-center">
            <div>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1 block">Live Status</span>
              <h2 className="text-2xl font-black text-text-main tracking-tighter uppercase">{order.status}</h2>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-1">Order Ref</span>
              <span className="text-sm font-black text-text-main tracking-widest">#{order.orderId}</span>
            </div>
          </div>

          <div className="p-8 bg-app-bg/50">
            <div className="relative">
              <div className="absolute top-1/2 left-0 w-full h-1 bg-border-main -translate-y-1/2 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
                  className="h-full bg-success-main"
                />
              </div>
              <div className="relative flex justify-between">
                {steps.map((step, idx) => (
                  <div key={step} className="flex flex-col items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all duration-500 z-10",
                      idx <= currentStep ? "bg-success-main border-white text-white shadow-md shadow-success-main/20" : "bg-white border-border-main text-text-muted"
                    )}>
                      {idx < currentStep ? <CheckCircle2 className="w-5 h-5" /> : idx === 0 ? <Package className="w-5 h-5" /> : idx === 1 ? <Utensils className="w-5 h-5" /> : idx === 2 ? <Truck className="w-5 h-5" /> : <Star className="w-5 h-5" />}
                    </div>
                    <span className={cn("text-[8px] font-black uppercase tracking-widest whitespace-nowrap", idx <= currentStep ? "text-text-main" : "text-text-muted")}>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-8 bg-white border-t border-border-main grid grid-cols-2 gap-8">
            <div>
              <span className="text-[9px] font-black text-text-muted uppercase tracking-widest block mb-1">Pickup Time</span>
              <span className="text-xs font-bold text-text-main">{order.pickupTime}</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] font-black text-text-muted uppercase tracking-widest block mb-1">Payment</span>
              <span className="text-xs font-bold text-text-main">{order.paymentMethod} • {order.paymentStatus}</span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function OurStory() {
  return (
    <div className="pb-20">
      {/* Hero */}
      <section className="bg-white border-b border-border-main py-20">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <span className="text-primary text-xs font-black uppercase tracking-[0.3em] block">Legacy of Taste</span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-text-main tracking-tighter leading-[0.9]">
            A CHICAGO<br />TRADITION <span className="text-primary italic font-serif tracking-normal">since 1998</span>
          </h1>
          <p className="text-lg text-text-muted leading-relaxed max-w-2xl mx-auto">
            Starting as a small neighborhood counter in Chicago's South Side, we've remained true to one principle: The best burger is the one made with passion and local pride.
          </p>
        </div>
      </section>

      {/* Philosophy */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid md:grid-cols-3 gap-12">
          {[
            { title: "Pure Wagyu", desc: "We source only the finest grain-fed Wagyu beef, marbled to perfection and ground fresh every single morning.", icon: Flame },
            { title: "Artisan Buns", desc: "Our signature brioche buns are baked locally, using a secret 24-hour fermentation process for that perfect pull.", icon: Utensils },
            { title: "Local Pride", desc: "From the heirloom tomatoes to our aged cheddar, we partner with Midwest farms to keep Chicago thriving.", icon: Award }
          ].map((v, idx) => (
            <div key={idx} className="space-y-4">
              <div className="w-12 h-12 bg-app-bg rounded-xl flex items-center justify-center">
                <v.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-sm font-black uppercase tracking-widest text-text-main">{v.title}</h3>
              <p className="text-sm text-text-muted leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* History Timeline */}
      <section className="bg-white border-y border-border-main py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-12">
              <div className="space-y-2">
                <h2 className="text-3xl font-extrabold text-text-main tracking-tight">OUR JOURNEY</h2>
                <div className="w-12 h-1.5 bg-primary rounded-full" />
              </div>
              
              <div className="space-y-10">
                {[
                  { year: "1998", event: "Founder Antonio 'Town' Rossi opens a 4-stool burger counter in Lincoln Park." },
                  { year: "2005", event: "Voted 'Chicago's Best New Flavor' by the local food critics." },
                  { year: "2015", event: "Expanded to five locations while keeping the original Lincoln Park spirit alive." },
                  { year: "2024", event: "Launching our Digital Kitchen to bring gourmet speed to every Chicagoan." }
                ].map((t, idx) => (
                  <div key={idx} className="flex gap-6 items-start group">
                    <span className="text-primary font-black text-xl tracking-tighter w-16 pt-0.5">{t.year}</span>
                    <div className="flex-1 space-y-1 pb-6 border-b border-border-main group-last:border-0">
                      <p className="text-sm font-bold text-text-main leading-relaxed">{t.event}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-[4/5] rounded-3xl overflow-hidden border border-border-main shadow-2xl skew-y-1 hover:skew-y-0 transition-transform duration-700">
                <img 
                  src="https://images.unsplash.com/photo-1550950158-d0d960dff51b?w=800" 
                  alt="Vintage Burger Joint" 
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-8 -left-8 bg-primary p-8 rounded-2xl shadow-xl hidden md:block">
                <p className="text-white font-black text-3xl tracking-tighter">QUALITY<br />FIRST</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Admin() {
  const { profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [activeTab, setActiveTab] = useState('Orders');
  const [adminOrderFilter, setAdminOrderFilter] = useState<'All' | 'Active' | 'Completed'>('All');
  const [seeding, setSeeding] = useState(false);
  const [backendSeeding, setBackendSeeding] = useState(false);

  const seedFromBackend = async () => {
    setBackendSeeding(true);
    try {
      const resp = await fetch('/api/admin/seed', { method: 'POST' });
      const data = await resp.json();
      if (data.success) {
        alert(`Backend Seeding Success!\nItems added: ${data.details.itemsAdded}\nCoupons added: ${data.details.couponsAdded}`);
      } else {
        alert(`Backend Seeding Failed: ${data.error}`);
      }
    } catch (err) {
      alert(`Error calling backend: ${String(err)}`);
    } finally {
      setBackendSeeding(false);
    }
  };

  const filteredOrders = orders.filter(o => {
    if (adminOrderFilter === 'Active') return ['Order Received', 'Preparing', 'Ready for Pickup'].includes(o.status);
    if (adminOrderFilter === 'Completed') return ['Completed', 'Cancelled'].includes(o.status);
    return true;
  });

  const seedData = async () => {
    setSeeding(true);
    const initialMenu = [
      // Burgers
      { name: "The Town Original", category: "Burgers", price: 12, rating: 4.9, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800", description: "Signature double-wagyu patty, aged cheddar, heirloom tomato, secret city sauce.", isVeg: false, isSpicy: false, popular: true },
      { name: "Smoky BBQ Beast", category: "Burgers", price: 14, rating: 4.8, image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=800", description: "Hickory-smoked beef, crispy bacon, beer-battered onion rings, bourbon BBQ glaze.", isVeg: false, isSpicy: true, popular: true },
      { name: "Truffle Mushroom", category: "Burgers", price: 16, rating: 4.7, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800", description: "Swiss cheese, wild sautéed mushrooms, truffle aioli, baby arugula.", isVeg: false, isSpicy: false, popular: true },
      { name: "Buffalo Heat", category: "Burgers", price: 13, rating: 4.6, image: "https://images.unsplash.com/photo-1525164286253-04e68b9d94bb?w=800", description: "Crispy chicken breast, buffalo glaze, blue cheese crumble, spicy slaw.", isVeg: false, isSpicy: true, popular: false },
      { name: "Garden Gourmet", category: "Burgers", price: 12, rating: 4.8, image: "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800", description: "Plant-based patty, vegan mozzarella, avocado smash, sprouted grains.", isVeg: true, isSpicy: false, popular: false },
      { name: "Bourbon Glazed Pride", category: "Burgers", price: 17, rating: 5.0, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800", description: "Bourbon-glazed patty with caramelized pears and gorgonzola.", isVeg: false, isSpicy: false, popular: true },
      { name: "The Southside Scrapper", category: "Burgers", price: 15, rating: 4.9, image: "https://images.unsplash.com/photo-1596662951482-0c4ba449265f?w=800", description: "Jalapeño-infused patty, pepper jack, spicy pickles, and habanero relish.", isVeg: false, isSpicy: true, popular: false },
      { name: "Midnight Garlic Stix", category: "Burgers", price: 14, rating: 4.6, image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=800", description: "Soft garlic butter glazed bun, seasoned beef, and heavy roasted garlic aioli.", isVeg: false, isSpicy: false, popular: false },
      
      // Fries (Sides)
      { name: "Truffle Parmesan Fries", category: "Fries", price: 7, rating: 4.9, image: "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=800", description: "Hand-cut Idaho potatoes, white truffle oil, fresh parmesan, parsley dust.", isVeg: true, isSpicy: false, popular: true },
      { name: "Loaded Chili Fries", category: "Fries", price: 9, rating: 4.7, image: "https://images.unsplash.com/photo-1585109649139-366815a0d713?w=800", description: "Beef chili, melted three-cheese blend, jalapeños, scallions.", isVeg: false, isSpicy: true, popular: true },
      { name: "Sweet Potato Crisps", category: "Fries", price: 6, rating: 4.5, image: "https://images.unsplash.com/photo-1619860860774-1e2e17343432?w=800", description: "Organic sweet potatoes with honey-cinnamon dusting.", isVeg: true, isSpicy: false, popular: false },
      { name: "Zesty Peri Peri", category: "Fries", price: 5, rating: 4.4, image: "https://images.unsplash.com/photo-1573016605884-f273e0dfa2e6?w=800", description: "Spicy peri-peri seasoning with a squeeze of lime.", isVeg: true, isSpicy: true, popular: false },
      { name: "Atomic Buffalo Fries", category: "Fries", price: 10, rating: 4.8, image: "https://images.unsplash.com/photo-1585109649139-366815a0d713?w=800", description: "Ghost pepper infused hot sauce, ranch drizzle, and blue cheese crumbles.", isVeg: true, isSpicy: true, popular: true },
      
      // Drinks
      { name: "Classic Cola", category: "Drinks", price: 4, rating: 4.2, image: "https://images.unsplash.com/photo-1594498653385-d5172c532c00?w=800", description: "Artisanal glass-bottled cane sugar cola.", isVeg: true, isSpicy: false, popular: false },
      { name: "Bourbon Vanilla Shake", category: "Drinks", price: 8, rating: 4.9, image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=800", description: "Hand-spun Tahitian vanilla ice cream, bourbon reduction flare.", isVeg: true, isSpicy: false, popular: true },
      { name: "Sparkling Lemonade", category: "Drinks", price: 5, rating: 4.7, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800", description: "Freshly squeezed lemons, mint sprig, sparkling spring water.", isVeg: true, isSpicy: false, popular: true },
      { name: "Iced Matcha Latte", category: "Drinks", price: 6, rating: 4.5, image: "https://images.unsplash.com/photo-1515823149244-247f8c983651?w=800", description: "Ceremonial grade matcha with oat milk.", isVeg: true, isSpicy: false, popular: false },
      { name: "Cold Brew Nitro", category: "Drinks", price: 7, rating: 4.9, image: "https://images.unsplash.com/photo-1517706362655-236b28399e4b?w=800", description: "Velvety smooth nitrogen-infused cold brew coffee.", isVeg: true, isSpicy: false, popular: true },
      
      // Combos
      { name: "The Duo Elite", category: "Combos", price: 18, rating: 4.9, image: "https://images.unsplash.com/photo-1610614819513-da654407baec?w=800", description: "Any Burger + Truffle Fries + Classic Cola.", isVeg: false, isSpicy: false, popular: true },
      { name: "The Big Party", category: "Combos", price: 45, rating: 5.0, image: "https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=800", description: "4 Town Originals, 2 Massive Fries, 4 Drinks.", isVeg: false, isSpicy: false, popular: true },
      
      // Desserts
      { name: "Fudge Lava Cake", category: "Desserts", price: 9, rating: 4.8, image: "https://images.unsplash.com/photo-1624353365286-3f8d62adda51?w=800", description: "Warm molten dark chocolate core, vanilla bean gelato side.", isVeg: true, isSpicy: false, popular: true },
      { name: "Seasonal Apple Tart", category: "Desserts", price: 8, rating: 4.6, image: "https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?w=800", description: "Caramelized Granny Smith apples, buttery shortcrust.", isVeg: true, isSpicy: false, popular: false },
      { name: "New York Cheesecake", category: "Desserts", price: 10, rating: 4.9, image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800", description: "Classic creamy cheesecake with berry compote.", isVeg: true, isSpicy: false, popular: true },
      { name: "Salted Caramel Pecan", category: "Desserts", price: 11, rating: 5.0, image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800", description: "Artisan vanilla ice cream topped with sea salt caramel and roasted pecans.", isVeg: true, isSpicy: false, popular: true }
    ];

    try {
      const menuRef = collection(db, 'menu');
      const existingMenu = await getDocs(menuRef);
      const existingNames = new Set(existingMenu.docs.map(doc => doc.data().name));

      for (const item of initialMenu) {
        if (!existingNames.has(item.name)) {
          await addDoc(menuRef, item);
        }
      }

      // Add coupons
      const couponRef = collection(db, 'coupons');
      const existingCoupons = await getDocs(couponRef);
      const existingCodes = new Set(existingCoupons.docs.map(doc => doc.data().code));
      
      const newCoupons = [
        { code: "WELCOME20", discount: 20, isActive: true, expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() },
        { code: "BTPARTY", discount: 15, isActive: true, expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString() },
        { code: "FRIESFREE", discount: 10, isActive: true, expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString() }
      ];

      for (const coupon of newCoupons) {
        if (!existingCodes.has(coupon.code)) {
          await addDoc(couponRef, coupon);
        }
      }

      // Add sample orders if requested (or just add them here)
      const ordersRef = collection(db, 'orders');
      const existingOrders = await getDocs(ordersRef);
      if (existingOrders.empty && profile?.uid) {
        const sampleOrders = [
          {
            orderId: "BT123456",
            customerId: profile.uid,
            customerName: profile.name || "Sample Customer",
            customerPhone: "555-0123",
            items: [
              { itemId: "s1", name: "The Town Original", price: 12, quantity: 2 },
              { itemId: "s2", name: "Truffle Parmesan Fries", price: 7, quantity: 1 }
            ],
            subtotal: 31,
            tax: 3.1,
            discount: 0,
            total: 34.1,
            status: "Completed",
            pickupTime: "Evening (7:00 PM)",
            paymentMethod: "Online Payment",
            paymentStatus: "Paid",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          },
          {
            orderId: "BT223344",
            customerId: profile.uid,
            customerName: profile.name || "Sample Customer",
            customerPhone: "555-0123",
            items: [
              { itemId: "s3", name: "Family Combo", price: 45, quantity: 1 }
            ],
            subtotal: 45,
            tax: 4.5,
            discount: 9, 
            total: 40.5,
            status: "Preparing",
            pickupTime: "ASAP",
            paymentMethod: "Cash on Pickup",
            paymentStatus: "Pending",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          },
          {
            orderId: "BT889900",
            customerId: profile.uid,
            customerName: profile.name || "Sample Customer",
            customerPhone: "555-0123",
            items: [
              { itemId: "s4", name: "Smoky BBQ Beast", price: 14, quantity: 1 },
              { itemId: "s5", name: "Bourbon Vanilla Shake", price: 8, quantity: 1 }
            ],
            subtotal: 22,
            tax: 2.2,
            discount: 4.4, 
            total: 19.8,
            status: "Ready for Pickup",
            pickupTime: "ASAP",
            paymentMethod: "Online Payment",
            paymentStatus: "Paid",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          },
          {
            orderId: "BT556677",
            customerId: profile.uid,
            customerName: profile.name || "Sample Customer",
            customerPhone: "555-0123",
            items: [
              { itemId: "s6", name: "Garden Gourmet", price: 12, quantity: 1 },
              { itemId: "s7", name: "Sparkling Lemonade", price: 5, quantity: 2 }
            ],
            subtotal: 22,
            tax: 2.2,
            discount: 0,
            total: 24.2,
            status: "Cancelled",
            pickupTime: "Next Hour",
            paymentMethod: "Cash on Pickup",
            paymentStatus: "N/A",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          }
        ];
        for (const order of sampleOrders) {
          await addDoc(ordersRef, order);
        }
      }

      alert('Full Menu, Coupon, and Sample Orders Seeded!');
    } catch (err) {
      console.error(err);
      alert('Seeding failed! Check rules/admin status.');
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    if (profile?.role !== 'admin') return;
    const qOrders = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubOrders = onSnapshot(qOrders, (s) => setOrders(s.docs.map(d => ({ id: d.id, ...d.data() } as Order))));
    
    const qMenu = query(collection(db, 'menu'));
    const unsubMenu = onSnapshot(qMenu, (s) => setMenu(s.docs.map(d => ({ id: d.id, ...d.data() } as MenuItem))));
    
    return () => { unsubOrders(); unsubMenu(); };
  }, [profile]);

  const updateStatus = async (id: string, status: Order['status']) => {
    await updateDoc(doc(db, 'orders', id), { status, updatedAt: serverTimestamp() });
  };

  if (profile?.role !== 'admin') {
    return (
      <div className="py-32 text-center pro-card max-w-xl mx-auto space-y-4">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto border-4 border-white shadow-sm">
          <Award className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-text-main uppercase tracking-tighter">Access Denied</h2>
        <p className="text-text-muted text-sm font-medium italic">Administrative privileges required for this view.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border-main pb-8">
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-text-main tracking-tighter uppercase">Operations Hub</h1>
          <p className="text-text-muted text-sm font-medium">Manage the town's finest culinary performance.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-1 p-1 bg-white border border-border-main rounded-lg">
            {['Orders', 'Menu', 'Sales'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-6 py-2.5 rounded-md text-[11px] font-black uppercase tracking-widest transition-all",
                  activeTab === tab ? "bg-app-bg text-text-main" : "text-text-muted hover:text-text-main"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <button 
            onClick={seedFromBackend} 
            disabled={backendSeeding}
            className="px-6 py-3 bg-white border border-border-main text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-app-bg transition-all"
          >
            {backendSeeding ? 'Processing...' : <><LayoutDashboard className="w-4 h-4" /> Backend Sync</>}
          </button>
          <button 
            onClick={seedData} 
            disabled={seeding}
            className="px-6 py-3 pro-btn-primary text-[10px] font-black uppercase tracking-widest flex items-center gap-2"
          >
            {seeding ? 'Syncing...' : <><RefreshCw className={cn("w-4 h-4", seeding && "animate-spin")} /> Update Data</>}
          </button>
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {activeTab === 'Orders' && (
          <div className="space-y-6">
            <div className="flex gap-4 border-b border-border-main pb-4 overflow-x-auto no-scrollbar">
              {(['All', 'Active', 'Completed'] as const).map(filter => (
                <button
                  key={filter}
                  onClick={() => setAdminOrderFilter(filter)}
                  className={cn(
                    "px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 whitespace-nowrap",
                    adminOrderFilter === filter ? "border-primary text-text-main" : "border-transparent text-text-muted hover:text-text-main"
                  )}
                >
                  {filter} ({filter === 'All' ? orders.length : filter === 'Active' ? orders.filter(o => ['Order Received', 'Preparing', 'Ready for Pickup'].includes(o.status)).length : orders.filter(o => ['Completed', 'Cancelled'].includes(o.status)).length})
                </button>
              ))}
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOrders.map(order => (
                <div key={order.id} className="pro-card p-6 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest block mb-0.5">#{order.orderId}</span>
                        <h4 className="text-sm font-extrabold text-text-main uppercase tracking-tight">{order.customerName}</h4>
                        <p className="text-[10px] text-text-muted font-bold tracking-widest uppercase">{order.pickupTime}</p>
                      </div>
                      <span className={cn(
                        "px-3 py-1 rounded text-[9px] font-black uppercase tracking-widest",
                        order.status === 'Order Received' ? "bg-blue-50 text-blue-700" :
                        order.status === 'Preparing' ? "bg-amber-50 text-amber-700" :
                        order.status === 'Ready for Pickup' ? "bg-emerald-50 text-emerald-700" :
                        order.status === 'Completed' ? "bg-slate-50 text-slate-700" :
                        order.status === 'Cancelled' ? "bg-red-50 text-red-700" : "bg-app-bg text-text-muted"
                      )}>
                        {order.status}
                      </span>
                    </div>
                    <div className="space-y-2 max-h-32 overflow-y-auto no-scrollbar py-2 border-y border-border-main">
                      {order.items.map((i: any, idx) => (
                        <div key={idx} className="flex justify-between text-[11px] font-bold">
                          <span className="text-text-main">{i.quantity}x {i.name}</span>
                          <span className="text-text-muted">${(i.price * i.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-6 space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">Total Sum</span>
                      <span className="text-xl font-black text-text-main tracking-tighter">${order.total.toFixed(2)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {['Preparing', 'Ready for Pickup', 'Completed', 'Cancelled'].map(s => (
                        <button
                          key={s}
                          onClick={() => updateStatus(order.id, s as any)}
                          className={cn(
                            "py-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border",
                            order.status === s 
                              ? "bg-text-main border-text-main text-white shadow-sm" 
                              : "bg-white border-border-main text-text-muted hover:border-primary hover:text-primary active:scale-95"
                          )}
                        >
                          {s === 'Ready for Pickup' ? 'Ready' : s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Menu' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {menu.map(item => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

function Dashboard() {
  const { user, profile } = useAuth();
  const { addItem } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const navigate = useNavigate();
  const [reorderingId, setReorderingId] = useState<string | null>(null);
  const [activeHistoryTab, setActiveHistoryTab] = useState<'Active' | 'History'>('Active');
  const [sortBy, setSortBy] = useState<'date' | 'total' | 'status'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'orders'),
      where('customerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
    });

    const qMenu = query(collection(db, 'menu'));
    const unsubMenu = onSnapshot(qMenu, (snapshot) => {
      setMenuItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem)));
    });

    return () => {
      unsub();
      unsubMenu();
    };
  }, [user]);

  const sortOrders = (orderList: Order[]) => {
    return [...orderList].sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'date') {
        const dateA = a.createdAt?.seconds || 0;
        const dateB = b.createdAt?.seconds || 0;
        comparison = dateA - dateB;
      } else if (sortBy === 'total') {
        comparison = a.total - b.total;
      } else if (sortBy === 'status') {
        comparison = a.status.localeCompare(b.status);
      }
      return sortDirection === 'desc' ? -comparison : comparison;
    });
  };

  const activeOrders = sortOrders(orders.filter(o => ['Order Received', 'Preparing', 'Ready for Pickup'].includes(o.status)));
  const pastOrders = sortOrders(orders.filter(o => ['Completed', 'Cancelled'].includes(o.status)));

  const handleReorder = (e: React.MouseEvent, order: Order) => {
    e.stopPropagation();
    setReorderingId(order.id);
    
    // Attempt to match order items with current menu items to get full data (images, etc)
    order.items.forEach(orderItem => {
      const fullItem = menuItems.find(mi => mi.id === orderItem.itemId);
      if (fullItem) {
        for (let i = 0; i < orderItem.quantity; i++) {
          addItem(fullItem);
        }
      }
    });

    setTimeout(() => {
      setReorderingId(null);
      navigate('/cart');
    }, 800);
  };

  if (!user) {
    return (
      <div className="py-32 text-center pro-card max-w-xl mx-auto space-y-4">
        <div className="w-16 h-16 bg-orange-50 text-primary rounded-full flex items-center justify-center mx-auto border-4 border-white shadow-sm">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-text-main uppercase tracking-tighter">Sign In Required</h2>
        <p className="text-text-muted text-sm font-medium italic">Please log in to view your order history.</p>
        <button onClick={() => navigate('/menu')} className="pro-btn-primary px-8 py-3 text-[10px] font-black uppercase tracking-widest mx-auto block">
          Go To Menu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-border-main pb-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-primary shadow-lg">
            <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} alt="User" referrerPolicy="no-referrer" />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-text-main tracking-tighter uppercase">{profile?.name || 'Gourmet Guest'}</h1>
            <p className="text-text-muted text-sm font-medium">{user.email}</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-3 bg-white border border-border-main rounded-xl text-center h-fit">
            <span className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Total Orders</span>
            <span className="text-xl font-black text-text-main">{orders.length}</span>
          </div>
          <div className="flex gap-1 p-1 bg-white border border-border-main rounded-lg h-fit">
            {(['Active', 'History'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveHistoryTab(tab)}
                className={cn(
                  "px-6 py-3 rounded-md text-[10px] font-black uppercase tracking-widest transition-all",
                  activeHistoryTab === tab ? "bg-app-bg text-text-main" : "text-text-muted hover:text-text-main"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <h2 className="text-sm font-black text-text-main uppercase tracking-[0.2em] flex items-center gap-3">
            <Clock className="w-4 h-4 text-primary" /> {activeHistoryTab === 'Active' ? 'Active Orders' : 'Order History'}
          </h2>

          <div className="flex items-center gap-4 bg-white border border-border-main p-1.5 rounded-xl self-start sm:self-auto">
            <div className="flex items-center gap-2 pl-2">
              <RefreshCw className="w-3.5 h-3.5 text-text-muted" />
              <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">Sort:</span>
            </div>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-app-bg border border-border-main px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
            >
              <option value="date">Date</option>
              <option value="total">Amount</option>
              <option value="status">Status</option>
            </select>
            <button 
              onClick={() => setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="p-1.5 hover:bg-app-bg rounded-lg transition-colors border border-border-main text-text-main"
              title={sortDirection === 'asc' ? 'Sort Ascending' : 'Sort Descending'}
            >
              {sortDirection === 'asc' ? <Plus className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {(activeHistoryTab === 'Active' ? activeOrders : pastOrders).length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            {(activeHistoryTab === 'Active' ? activeOrders : pastOrders).map(order => (
              <motion.div 
                key={order.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="pro-card p-6 space-y-6 group hover:border-primary transition-colors cursor-pointer"
                onClick={() => navigate(`/tracking/${order.id}`)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest block mb-1">#{order.orderId}</span>
                    <h3 className="text-sm font-extrabold text-text-main uppercase tracking-tight">
                      {order.createdAt?.seconds ? new Date(order.createdAt.seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Processing...'}
                    </h3>
                  </div>
                  <span className={cn(
                    "px-3 py-1 rounded text-[9px] font-black uppercase tracking-widest",
                    order.status === 'Completed' ? "bg-green-50 text-green-600" :
                    order.status === 'Cancelled' ? "bg-red-50 text-red-600" : 
                    order.status === 'Ready for Pickup' ? "bg-blue-50 text-blue-600 animate-pulse font-black" : "bg-orange-50 text-orange-600"
                  )}>
                    {order.status}
                  </span>
                </div>

                <div className="space-y-2 border-y border-border-main py-4">
                  {order.items.map((item: any, idx) => (
                    <div key={idx} className="flex justify-between text-[11px] font-bold">
                      <span className="text-text-main">{item.quantity}x {item.name}</span>
                      <span className="text-text-muted">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-text-muted">
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Pickup at {order.pickupTime}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-0.5">Total Amount</span>
                    <span className="text-xl font-black text-text-main tracking-tighter">${order.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    onClick={() => navigate(`/tracking/${order.id}`)}
                    className="py-3 bg-white border border-border-main text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-app-bg transition-colors flex items-center justify-center gap-2"
                  >
                    Details <ChevronRight className="w-3 h-3" />
                  </button>
                  <button 
                    onClick={(e) => handleReorder(e, order)}
                    disabled={reorderingId === order.id}
                    className="py-3 pro-btn-primary text-[10px] font-black uppercase tracking-widest rounded-lg flex items-center justify-center gap-2"
                  >
                    {reorderingId === order.id ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3 h-3" />
                    )}
                    Reorder
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-20 pro-card text-center space-y-4">
            <Utensils className="w-12 h-12 text-border-main mx-auto" />
            <p className="text-text-muted font-bold uppercase tracking-widest text-xs">
              {activeHistoryTab === 'Active' ? 'No active orders' : 'No history found'}
            </p>
            <button onClick={() => navigate('/menu')} className="pro-btn-primary px-8 py-3 text-[10px] font-black uppercase tracking-widest mx-auto block">
              Start Your First Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function OrderDetails() {
  return <Tracking />; // Reuse tracking for now or extend
}

function Footer() {
  return (
    <footer className="pro-sidebar py-20 mt-20 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-12">
        <div className="col-span-2 space-y-6">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Flame className="text-white w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-white uppercase">BURGER<span className="text-primary">TOWN</span></span>
          </div>
          <p className="text-white/40 text-sm max-w-sm leading-relaxed font-medium">
            Setting the professional standard for gourmet burgers in Chicago since 1998. Freshly ground daily, sourced locally, and prepared with precision.
          </p>
        </div>
        <div className="space-y-4">
          <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">RESOURCES</h4>
          <div className="flex flex-col gap-2 text-white/50 text-sm font-semibold">
            <Link to="/menu" className="hover:text-white transition-colors">Digital Menu</Link>
            <Link to="/tracking" className="hover:text-white transition-colors">Track Order</Link>
          </div>
        </div>
        <div className="space-y-4">
          <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">SOCIAL</h4>
          <div className="flex flex-col gap-2 text-white/50 text-sm font-semibold">
            <a href="#" className="hover:text-white transition-colors">Instagram</a>
            <a href="#" className="hover:text-white transition-colors">Twitter (X)</a>
            <a href="#" className="hover:text-white transition-colors">Facebook</a>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-white/20 text-[10px] font-black tracking-widest uppercase">© 2026 BURGER TOWN GOURMET GROUP. ALL RIGHTS RESERVED.</p>
        <div className="flex gap-8 text-white/20 text-[10px] font-black tracking-widest uppercase">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}

function AppContent() {
  return (
    <div className="min-h-screen bg-app-bg font-sans selection:bg-primary/20 selection:text-primary">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/tracking" element={<Tracking />} />
          <Route path="/tracking/:id" element={<Tracking />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/story" element={<OurStory />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
