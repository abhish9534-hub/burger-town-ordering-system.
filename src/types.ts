export interface MenuItem {
  id: string;
  name: string;
  category: "Burgers" | "Sides" | "Drinks" | "Combos" | "Desserts";
  price: number;
  rating: number;
  image: string;
  description: string;
  isVeg: boolean;
  isSpicy: boolean;
  popular: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface Order {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: {
    itemId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: "Order Received" | "Preparing" | "Ready for Pickup" | "Completed" | "Cancelled";
  pickupTime: string;
  paymentMethod: "Cash on Pickup" | "Online Payment";
  paymentStatus: "Pending" | "Paid";
  createdAt: any;
  updatedAt: any;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: "customer" | "admin";
  favorites: string[];
  loyaltyPoints: number;
}

export interface Coupon {
  id: string;
  code: string;
  discount: number;
  isActive: boolean;
}
