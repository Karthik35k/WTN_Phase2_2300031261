# Real Estate Property Management System (EstateHub)

A full-stack, microservices-based Real Estate Property Management System built with **React + Vite + Tailwind CSS**, **Node.js + Express.js**, **MongoDB + Mongoose**, **JWT + bcrypt**, **Cloudinary + Multer**, **Leaflet + OpenStreetMap**, **Recharts**, and **Nodemailer**.

## Architecture

| Service | Port | Responsibility |
| --- | --- | --- |
| **API Gateway** | `5000` | Unified REST proxy, CORS, Helmet, rate limiting, `/api/health`, `/api/admin/overview` aggregation |
| **1. AuthService** | `5001` | Registration, login, logout, JWT signing, bcrypt password encryption, RBAC |
| **2. UserService** | `5002` | Customer & agent profiles, saved properties, admin user management |
| **3. PropertyService** | `5003` | Property CRUD, availability status, multi-image uploads (Cloudinary + local fallback) |
| **4. SearchService** | `5004` | City/locality search, Buy/Rent, BHK, type, budget, bed/bath filters, sorting & pagination |
| **5. EnquiryService** | `5005` | Property enquiries, status tracking (`Pending`, `Contacted`, `Completed`), agent alerts |
| **6. VisitService** | `5006` | Site visit scheduling, conflict-free slot generation, approve/reject/reschedule |
| **7. NotificationService** | `5007` | Nodemailer email notifications + MongoDB in-app notifications |
| **Frontend (React + Vite)** | `5173` | 19 responsive pages with navy/white/orange UI, Leaflet maps & Recharts dashboards |

## MongoDB Collections

- `users` — Customers, Agents, Admins (timestamps, role indexes, bcrypt password hashes)
- `properties` — Buy/Rent listings, specs, amenities, images, geo coordinates, nearby places, agent refs
- `enquiries` — Customer property enquiries linked to `Property`, `Customer`, and `Agent`
- `sitevisits` — Date/time site visits with conflict detection and reschedule tracking
- `notifications` — Persistent in-app notifications and email delivery status

## Prerequisites

- **Node.js** 18+ (tested on Node 24)
- **MongoDB** 6/7 running locally (`mongodb://127.0.0.1:27017/realestate_db`) OR MongoDB Atlas URI OR Docker

## Quick Start (Local Development)

### 1. Environment Configuration
Copy `.env.example` to `.env` in the project root and update values as needed:
```bash
cp .env.example .env
```
> **Note:** Cloudinary and SMTP (Nodemailer) are optional in local development.
> - Without `CLOUDINARY_*` keys, uploaded images are saved locally inside `backend/property-service/uploads/` and served through the API Gateway at `/uploads/*`.
> - Without `SMTP_*` keys, email payloads are logged to the `notification-service` console while in-app notifications are fully persisted in MongoDB.

### 2. Install Dependencies
```bash
# Backend (all 7 microservices + API Gateway via npm workspaces)
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Seed Sample Data (includes Vijayawada 2BHK Apartments)
Make sure MongoDB is running, then run:
```bash
cd backend
npm run seed
```

### 4. Start All Microservices + API Gateway
```bash
cd backend
npm start
```
To run an individual microservice independently:
```bash
cd backend/property-service
npm start
```

### 5. Start the Frontend
```bash
cd frontend
npm run dev
```
Open **http://localhost:5173** in your browser.

### 6. Verify the Complete 13-Step Case Study Workflow
With all services running:
```bash
cd backend
npm run verify
```
This script verifies:
`Customer Registration → Search 2BHK in Vijayawada → View Property → Submit Enquiry → Agent Enquiry Notification → Schedule Site Visit → Conflict Prevention (409) → Agent Approval → Customer Confirmation Notification → Dashboard Verification → Admin Overview Aggregation`.

## Quick Start (Docker Compose)

```bash
docker compose up --build
```
- Frontend: http://localhost:8080
- API Gateway: http://localhost:5000/api/health
- MongoDB: `mongodb://localhost:27017/realestate_db`

Then seed inside the running environment:
```bash
cd backend
MONGO_URI=mongodb://127.0.0.1:27017/realestate_db npm run seed
```

## Demo Login Accounts

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@estatehub.com` | `Admin@123` |
| **Agent (Vijayawada)** | `ramesh.agent@estatehub.com` | `Agent@123` |
| **Agent (Hyderabad)** | `priya.agent@estatehub.com` | `Agent@123` |
| **Customer** | `karthik.customer@estatehub.com` | `Customer@123` |

## Frontend Pages (19 Pages)

1. Home Page (`/`)
2. Customer Registration (`/register/customer`)
3. Agent Registration (`/register/agent`)
4. Login Page (`/login`)
5. Property Search Page (`/properties`)
6. Buy Properties (`/buy`)
7. Rent Properties (`/rent`)
8. Property Details (`/properties/:id`)
9. Add Property (`/agent/properties/new`)
10. Edit Property (`/agent/properties/edit/:id`)
11. Customer Dashboard (`/dashboard/customer`)
12. Agent Dashboard (`/dashboard/agent`)
13. My Property Listings (`/agent/listings`)
14. Property Enquiries (`/enquiries`)
15. Site Visit Scheduling (`/visits/schedule/:propertyId`)
16. My Scheduled Visits (`/visits`)
17. Admin Dashboard (`/admin/dashboard`)
18. User Management (`/admin/users`)
19. Property Management (`/admin/properties`)
