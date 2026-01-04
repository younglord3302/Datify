# DATIFY - Premium Dating App

A high-end, neon-themed dating application featuring glassmorphism, real-time messaging, and an interactive landing page.

![Banner](https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&h=400&fit=crop)

## ✨ Features

- 💖 **Premium Swipe Interface**: High-quality card stack with animations.
- 💬 **Real-time Chat**: Socket.io powered messaging service.
- 🎨 **Neon Glassmorphism**: Stunning visual design with interactive backgrounds.
- 🔐 **JWT Authentication**: Secure login and registration.
- 📱 **Mobile First**: Fully responsive design for all screen sizes.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide icons, React Spring.
- **Backend**: Node.js, Express, Socket.io, JWT.
- **Monorepo Management**: Nx (optional).

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd test-project-dating
```

### 2. Install Dependencies
```bash
# In the root or individual folders
npm install
```

### 3. Set Up Environment Variables
Create `.env` files in `apps/web` and `apps/messaging-service` based on the `.env.example` files provided.

### 4. Run Locally
**Backend:**
```bash
cd apps/messaging-service
npm run dev
```

**Frontend:**
```bash
cd apps/web
npm run dev
```

## 🌍 Deployment

### Frontend (Vercel)
The `apps/web` directory is configured for Vercel. 
- Link your GitHub repo to Vercel.
- Set the **Root Directory** to `apps/web`.
- Configure `VITE_API_URL` to point to your live backend.

### Backend (Render/Railway)
- Deploy `apps/messaging-service`.
- Ensure `JWT_SECRET` and `PORT` are set in the environment.
- Use `npm start` as the start command.

---
© 2026 Datify Inc. All rights reserved.
