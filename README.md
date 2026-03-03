# 📚 BookPortal

BookPortal is a modern, responsive web application designed for book lovers to discover, manage, and share their personal libraries. Built with the MERN stack (MongoDB, Express, React, Node.js) and styled with Tailwind CSS and Framer Motion for a premium user experience.

## ✨ Features

- **Elegant UI**: Modern design with horizontal navigation, beautiful typography (Bodoni Moda), and smooth animations.
- **Role-Based Access**: Specialized views for Members and Administrators.
- **Admin Command Center**: Advanced dashboard for monitoring system health, operational logs, and inventory.
- **Member Dashboard**: Personalized space for tracking reading activity and borrowed books.
- **Responsive Design**: Optimized for everything from mobile devices to desktop monitors.
- **Unified Layout**: Consistent headers and footers across all pages.

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (Running locally or via Atlas)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/book-portal.git
   cd book-portal
   ```

2. **Setup Backend**
   ```bash
   cd Backend
   npm install
   npm run dev
   ```

3. **Setup Frontend**
   ```bash
   cd ../Frontend
   npm install
   npm run dev
   ```

## 🔐 Credentials (Demo/Mock)

Because the app uses a temporary mock authentication system for demonstration:

### Administrator
- **Email**: `admin@gmail.com`
- **Password**: `admin123`

### Member
- **Email**: Any other email
- **Password**: Any password

## 🛠️ Tech Stack

- **Frontend**: React, Tailwind CSS, Framer Motion, Lucide React
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Routing**: React Router DOM

## 📂 Project Structure

```text
├── Backend/          # Node.js/Express server logic
└── Frontend/         # React/Vite application
    ├── src/
    │   ├── components/  # Reusable UI components (Navbar, Footer, etc.)
    │   ├── context/     # Auth and Global State management
    │   ├── pages/       # Page views (Home, Admin, Dashboard)
    │   └── assets/      # Static images and styles
    └── index.html       # Entry point with font/favicon configs
```

---
Made with ❤️ for readers everywhere.
