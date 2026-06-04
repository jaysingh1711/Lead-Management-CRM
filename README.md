# Lead Management CRM

A production-grade, highly aesthetic **Full-Stack Lead Management CRM** built for small businesses. It features a modern React/Vite dashboard styled with a custom, glassmorphic dark-mode CSS design system and a robust Express backend. 

To ensure a seamless **zero-setup evaluation experience**, the backend is engineered to run on a local **SQLite** database file by default. It can be instantly upgraded to **MongoDB** or **PostgreSQL** via simple environment variable overrides.

---

## 🚀 Key Features

* **Lead Management (CRUD)**: Easily Add, View, Edit, and Delete leads.
* **Inline Quick-Status Updates**: Change lead status (`New`, `Contacted`, `Qualified`, `Converted`, `Lost`) directly from the dashboard list using colored status badges.
* **Global Search**: Instantly search leads across `Name`, `Email`, or `Company Name`.
* **Advanced Filtering & Sorting**: Filter by lead status, adjust page limits, and sort dynamically by column headers (Name, Company, Status, or Created Date).
* **Live Statistics Dashboard**: Real-time KPI metrics displaying Total Leads, Active Pipeline count, Converted Leads, and a colored visual progress indicator for the conversion rate.
* **Pagination**: Interactive page selector with cursor tracking.
* **Premium Glassmorphic UI**: Custom Vanilla CSS theme featuring backdrop-blur panels, neon gradients, interactive hover effects, and modern form validations.
* **Responsive Mobile Cards**: Desktop-first layout that turns into readable card interfaces on tablets and mobile screens.

---

## 🛠️ Tech Stack

* **Frontend**: React.js + Vite (JavaScript) + Lucide Icons
* **Frontend Styling**: Vanilla CSS (CSS Custom Variables & Glassmorphism)
* **Backend**: Node.js + Express.js
* **Database Drivers**: Sequelize ORM (for SQLite/PostgreSQL) and Mongoose ODM (for MongoDB)
* **Concurrence Runner**: Concurrently (Single command start)

---

## 📁 Directory Structure

```text
lead-management-crm/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # UI Components (StatsDashboard, LeadTable, LeadModal)
│   │   ├── App.jsx         # App State Coordinator
│   │   ├── index.css       # Design System Tokens & Global CSS
│   │   └── main.jsx        # Bootstrapper
│   └── package.json
├── server/                 # Express Backend
│   ├── src/
│   │   ├── config/         # Database Switcher (db.js)
│   │   ├── models/         # SQLite/Mongoose Schemas (lead.model.js)
│   │   ├── repositories/   # DB Adapter Pattern (leadRepository.js)
│   │   ├── controllers/    # API Request Handlers (leadController.js)
│   │   └── index.js        # Server Entrypoint
│   ├── package.json
│   └── .env
└── package.json            # Monorepo Concurrency Runner
```

---

## ⚙️ Quick Start Setup

### Prerequisites
Make sure you have [Node.js (v18+)](https://nodejs.org/) installed.

### 1. Installation
In the root directory of the project, run:
```bash
npm run install:all
```
This will automatically install dependencies for both the frontend (`/client`) and the backend (`/server`).

### 2. Start Application
To boot both the Express server (port 5050) and the React Vite client (port 5173) simultaneously, run:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser to view the CRM dashboard.

---

## 🛢️ Database Configuration

By default, the server runs using **SQLite** (creating a local database file named `server/database.sqlite`). You do not need to install anything.

### Switching to MongoDB Atlas:
1. Open `server/.env`
2. Add your MongoDB connection string:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/crm?retryWrites=true&w=majority
   ```
3. Restart the server (`npm run dev`). The server logs will display: `Successfully connected to MongoDB via Mongoose`.

---

## 📡 API Documentation

All routes are mounted under `http://localhost:5050/api/leads`.

### 1. Create Lead
* **Route**: `POST /api/leads`
* **Body** (JSON):
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@company.com",
    "phone": "+1 555-0144",
    "company": "Stark Industries",
    "status": "Qualified",
    "notes": "Interested in enterprise CRM suite."
  }
  ```
* **Response**: `201 Created` with lead record object.

### 2. Get All Leads (Paginated, Filtered & Sorted)
* **Route**: `GET /api/leads`
* **Query Params**:
  * `page` (default: `1`)
  * `limit` (default: `10`)
  * `search` (optional, searches name/email/company)
  * `status` (optional: `New`, `Contacted`, `Qualified`, `Converted`, `Lost`)
  * `sortBy` (default: `createdAt`, options: `name`, `company`, `status`, `createdAt`)
  * `sortOrder` (default: `DESC`, options: `ASC`, `DESC`)
* **Response**: `200 OK` with list data and pagination headers.

### 3. Get Pipeline Stats
* **Route**: `GET /api/leads/stats`
* **Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "total": 12,
      "statusCounts": {
        "New": 3,
        "Contacted": 2,
        "Qualified": 4,
        "Converted": 2,
        "Lost": 1
      },
      "conversionRate": 16.67
    }
  }
  ```

### 4. Update Lead Details
* **Route**: `PUT /api/leads/:id`
* **Body**: Full or partial fields.
* **Response**: `200 OK` with updated record object.

### 5. Delete Lead
* **Route**: `DELETE /api/leads/:id`
* **Response**: `200 OK` showing success status.
