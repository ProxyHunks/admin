# Olyth Admin Panel & Supabase Backend

This repository contains the Next.js Admin Panel and the Supabase Backend architecture for Olyth.

## Project Structure

```
d:\olyth\
├── admin/                     # Next.js Admin Panel Application
│   ├── src/
│   │   ├── app/               # App Router pages and layouts
│   │   │   ├── (auth)/        # Authentication routes
│   │   │   └── (dashboard)/   # Protected admin dashboard routes
│   │   ├── components/        # Reusable UI components (e.g., DataTable)
│   │   ├── lib/               # Supabase SSR clients and middleware
│   │   ├── types/             # TypeScript definitions (database.types.ts)
│   │   └── utils/             # Helper functions (cn.ts)
├── supabase/
│   └── migrations/            # Supabase SQL Migrations (Schema, RLS)
└── app/                       # Existing Vite Frontend Application
```

## Installation Guide

### Prerequisites
- Node.js 20+
- npm or yarn
- Supabase CLI (optional, for local development)

### Environment Variables
Create a `.env.local` file in `d:\olyth\admin` with the following variables:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Setup Steps
1. Navigate to the admin directory: `cd d:\olyth\admin`
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`
4. The Admin Panel will be available at `http://localhost:3000`.

## Supabase Setup

### 1. Database Schema
Execute the SQL migrations found in `d:\olyth\supabase\migrations\` in your Supabase project's SQL editor.
- `20260606000000_initial_schema.sql`: Creates tables, relationships, and triggers.
- `20260606000001_rls_and_storage.sql`: Configures Row Level Security (RLS) policies and Storage buckets.

### 2. Database Schema Explanation
- **`profiles`**: Extends `auth.users` to store first/last name and Role (Super Admin, Admin, Staff, User). Automatically populated via trigger on user signup.
- **`waitlist_entries`**, **`sales_inquiries`**, **`support_tickets`**, **`feedback`**: Tables designed to capture submissions from the frontend Vite app.
- **`subscriptions`**: Tracks user subscriptions.
- **`products`**, **`categories`**, **`orders`**, **`order_items`**: E-commerce schemas managed entirely via the Admin Panel.

### 3. Row Level Security (RLS)
- **Public access**: Anyone can insert into `waitlist_entries`, `sales_inquiries`, `support_tickets`, and `feedback`. Anyone can read `products` and `categories`.
- **Protected access**: Only users with the `Admin` or `Super Admin` role in the `profiles` table can view, update, and delete entries across all tables.

## Deployment Guide

1. **Admin Panel**: Deploy the `admin` directory to Vercel. Ensure you add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the Vercel project environment variables.
2. **Supabase**: Connect your GitHub repository to Supabase to automatically apply database migrations on push, or apply them manually using the Supabase CLI (`supabase db push`).
