# Burger Town Online Ordering

A modern, full-stack restaurant online ordering system (Pickup Only) built with React, Express, and Firebase.

## Features

### Customer Side
- **Landing Page**: Immersive branding with animations.
- **Menu System**: Categories, search, filters (Veg/Spicy), and popular items.
- **Cart & Checkout**: Real-time total calculation, tax, and pickup time selection.
- **Order Tracking**: Live progress bar showing the order status (Received -> Preparing -> Ready -> Completed).
- **AI Recommendations**: Personalized meal suggestions using Gemini AI based on cart items.

### Admin Side
- **Management Dashboard**: Update order status in real-time.
- **Menu Management**: View and manage current items (Seeding available for initial setup).

## Tech Stack
- **Frontend**: React.js with Tailwind CSS & Framer Motion.
- **Backend**: Node.js + Express.js.
- **Database**: Firebase Firestore.
- **Authentication**: Firebase Google Login.
- **AI**: Google Gemini API via `@google/genai`.

## Getting Started

1. **Environment Variables**:
   Define `GEMINI_API_KEY` in your environment (AI Studio handles this automatically).
   
2. **Installation**:
   ```bash
   npm install
   ```

3. **Development**:
   ```bash
   npm run dev
   ```

4. **Seeding**:
   As the owner (`abhish9534@gmail.com`), go to the Admin Panel and click "Seed Initial Menu" to populate the database with sample burgers.

## Deployment
- The app is configured for full-stack deployment.
- Static files served from `dist/` in production.
- Express backend handles API routes and Vite middleware.
