# LeadFlow CRM - Client Lead Management System

LeadFlow CRM is a Mini CRM application built for **Future Interns Full Stack Web Development Task 2**.

It helps admins manage client leads, track lead status, add follow-up notes, and monitor conversions from a secure dashboard.

## Features

- Admin login using Firebase Authentication
- Protected CRM dashboard
- Add new client leads
- View all leads
- Search leads by name, email, phone, or source
- Filter leads by status
- Update lead status: New, Contacted, Converted
- Edit follow-up notes
- Delete leads with confirmation
- Analytics dashboard with charts
- Settings page
- Responsive professional CRM UI
- Firebase Firestore database
- Toast notifications

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Firebase Authentication
- Firebase Firestore
- Recharts
- Lucide React
- React Hot Toast
- Vercel

## Project Structure

```txt
future-fs-02
├── app
│   ├── analytics
│   ├── dashboard
│   ├── leads
│   ├── login
│   ├── settings
│   ├── globals.css
│   └── layout.tsx
├── components
│   ├── DashboardCards.tsx
│   ├── LeadForm.tsx
│   ├── LeadTable.tsx
│   ├── ProtectedRoute.tsx
│   ├── Sidebar.tsx
│   └── Topbar.tsx
├── lib
│   └── firebase.ts
└── README.md