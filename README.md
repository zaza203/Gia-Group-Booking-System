# GIA Group Booking System (Recruitment Project)

> A Web App (PWA) designed for seamless resource management and scheduling within the GIA Group ecosystem.

---

## 🏗️ Architectural Excellence

This project follows a clean, modular architecture designed for scalability, maintainability, and high performance.

### Backend Strategy
- **Layered Pattern**: Utilizes a Controller-Route-Data pattern to decouple business logic from transport layers.
- **Prisma ORM**: Chosen for type-safe database access, automated migrations, and high-performance queries on PostgreSQL.
- **Centralized Middleware**: Implements robust JWT-based authentication and role-based access control (RBAC) at the route level.
- **Service Utilities**: Modularized helpers for Email (Nodemailer) and Notifications ensuring DRY code.

### Frontend Strategy
- **Component-Driven Design**: Built with modular, reusable React components based on a proprietary design system.
- **Context API**: Modern state management for global authentication and user preferences without the overhead of Redux.
- **Predictive UX**: Features like "Recently Viewed" resources and real-time availability checks enhance user efficiency.
- **PWA Integration**: Fully responsive and installable, providing a native-like experience on mobile and desktop.

---

## 🛠️ Technical Choices & Relevance

| Technology | Relevance |
|:---|:---|
| **React + Vite** | Provides a blazing-fast development experience and optimized production bundles. |
| **TailwindCSS** | Ensures rapid, consistent styling that strictly adheres to the GIA Group's graphic charter. |
| **Node.js + Express** | High-concurrency runtime capable of handling numerous real-time booking requests. |
| **Supabase (PostgreSQL)** | Enterprise-grade reliability with built-in scalability and security features. |
| **Lucide Icons** | A lightweight, modern icon library that matches the clean corporate aesthetic. |

---

## 🧩 Core Features & Ergonomics

### User Experience (UX)
- **Fluid Interface**: Transitions and loading states (managed via `Skeleton` or `Curation`) ensure zero layout shifts.
- **Recently Viewed**: Intelligently tracks user history locally to speed up recurring bookings.
- **Intelligent Notifications**: Multi-channel notifications (In-app & Email) for both bookers and resource creators.

### Business Rules (Enforced)
- **Dynamic Availability**: Instant conflict detection prevents double-bookings.
- **Validation Layers**: Strict validation for booking durations (30m - 8h) and operating windows (8 AM - 8 PM).
- **History Tracking**: Resources track their creators and historical usage for future analytics.

---

## 🎨 Graphic Charter Adherence

The application meticulously follows the GIA Group visual identity:
- **Primary Palette**: `#0066CC` (Primary Blue), `#004B99` (Dark Blue), `#3399FF` (Light Blue).
- **Typography**: Optimized for readability using `Inter` and `Roboto` families.
- **Design Tokens**: Consistent border-radius (`0.75rem`), spacing, and shadow systems define a premium "Glassmorphism" feel.

---

## 📋 Documentation & Delivery

### Functional Integrity
The project is delivered as a fully functional, end-to-end system.
- **Verification Plan**: All core flows (Auth -> Browse -> Book -> Notify) have been manually verified.
- **Error Handling**: Graceful degradation and user-friendly error messages are implemented across all layers.

### Setup Instructions
1. **Repository Structure**:
   - `/backend`: Node.js API with Prisma
   - `/frontend`: React client with Tailwind
2. **Setup**:
   - Run `npm install` in both directories.
   - Configure `.env` files using the provided templates.
   - Run `npx prisma db push` to initialize the database.
 ## 🌐 Live Demo & Testing

### Test the Application
You can visit the live application here to test all features:
[xxxx i will replace after](xxxx i will replace after)

### 🔑 Demo Credentials

| Role | Email | Password |
|:---|:---|:---|
| **Admin** | `admin@gia.com` | `admin123` |
| **User** | `user@gia.com` | `user123` |

## 🚀 Quick Start
   - Start with `npm run dev`.

---

## 👤 Project Status
**Author**: Ihimbru Zadolf GIA Group Recruitment Candidate  
**Submission Date**: February 15, 2026  
**Status**: 🚀 **Market-Ready / Feature-Complete**
