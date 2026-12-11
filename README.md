# StockFlow – Inventory & Order Management System

StockFlow is a MERN stack web application designed to manage products, inventory, staff, and customer orders through a centralized dashboard. It provides role-based access, automated stock management, order lifecycle tracking, and inventory insights.

## Live Demo

[Open StockFlow](https://stockflow-lac-rho.vercel.app/)

## Problem Statement

Small and medium-sized businesses often rely on manual methods or spreadsheets to manage inventory and orders. This can lead to stock inaccuracies, inefficient order processing, and difficulty tracking inventory changes.

## Proposed Solution

StockFlow is a MERN stack application that centralizes product, inventory, staff, and order management. It automates stock updates, maintains inventory consistency using MongoDB transactions, provides role-based access, and offers dashboard analytics for better inventory monitoring.

## Features

### Dashboard
- Overview of total products, orders, available stock, and order value.
- Inventory health indicators and low-stock alerts.
- Product category insights.
- Stock movement trends and recent activity.

### Product Management
- Create, view, update, and delete products.
- Search products and filter by category.
- Admin-only product management.
- Staff users have read-only product access.
- Manual stock adjustments with movement tracking.

### Order Management
- Create orders containing multiple products.
- Automatic stock deduction when an order is placed.
- Validate product availability and quantities.
- Track order status through defined stages.
- Restore stock when an order is cancelled.
- MongoDB transactions to prevent partial stock updates.

### Stock Movement Management
- Track Stock In and Stock Out operations.
- Record previous and updated stock quantities.
- Track movement reasons and performing users.
- Filter and search movement history.
- Export stock movement data to Excel.

### Staff Management
- Admin-only staff directory.
- View staff names, email addresses, roles, and joining dates.
- Search staff members.
- Delete staff accounts with confirmation.

### Authentication and Security
- User registration and login.
- JWT-based authentication.
- Admin and Staff roles.
- Forgot-password and email-based password reset.
- Secure password hashing using bcryptjs.
- Role-based route protection.

### Additional Features
- User profile management.
- Profile picture upload and removal.
- Low-stock notifications.
- Dark and light themes.
- Responsive interface.

## Tech Stack

**Frontend**
- React
- Vite
- React Router
- Axios
- Recharts
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Multer
- Nodemailer

## Project Structure

```text
stockFlow/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
├── .gitignore
└── README.md
```

## Application Architecture

StockFlow follows a client-server architecture:

1. The React frontend communicates with the backend through Axios API requests.
2. Express.js handles API routes and middleware.
3. JWT middleware handles authentication and role-based authorization.
4. Controllers implement application business logic.
5. Mongoose models interact with MongoDB.
6. MongoDB transactions maintain consistency during order and stock updates.

**Application flow:**

`React Frontend → Express REST API → Authentication Middleware → Controllers → MongoDB`

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB configured as a replica set
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/2300040100/stockflow.git
cd stockflow
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_google_app_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587

FRONTEND_URL=http://localhost:5173
```

Replace the example values with your own configuration. Never commit your `.env` file.

Start the backend:

```bash
node server.js
```

Backend URL: `http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

For production, configure `VITE_API_URL` in Vercel using your deployed Render backend URL ending in `/api`.

Start the frontend:

```bash
npm run dev
```

Open the URL displayed by Vite, usually:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a staff user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password/:token` | Reset password |
| GET | `/api/products` | Get products |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| PATCH | `/api/products/:id/adjust-stock` | Adjust product stock |
| GET | `/api/orders` | Get orders |
| POST | `/api/orders` | Create order |
| GET | `/api/stock-movements` | Get stock movement history |
| GET | `/api/staff` | Get staff members (Admin) |
| DELETE | `/api/staff/:id` | Delete staff member (Admin) |
| GET | `/api/profile` | Get current user profile |
| PUT | `/api/profile` | Update profile |
| POST | `/api/profile/upload-picture` | Upload profile picture |
| DELETE | `/api/profile/profile-picture` | Remove profile picture |

Protected endpoints require a valid JWT. Administrative operations require the Admin role.

## Inventory Consistency

StockFlow uses MongoDB transactions when creating and cancelling orders. Stock changes and order updates succeed together or roll back together if an operation fails.

MongoDB must be configured as a replica set to support transactions.

## Security

- Passwords are hashed using bcryptjs.
- JWT protects authenticated routes.
- Role-based authorization restricts administrative operations.
- Password reset tokens are securely hashed and expire after 15 minutes.
- Environment variables are used for sensitive configuration.
- Profile image uploads have file type and size restrictions.

## Testing and Validation

The project was checked using:

- Vite production build.
- Node.js syntax checks.
- npm dependency audits.
- Manual API testing using Postman.
- Manual frontend functionality testing.
- Manual verification of order creation, stock deduction, and cancellation workflows.
- Manual verification of staff-management operations and authorization.

## Screenshots

### Sign In

![Sign In](screenshots/signinpage.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Dashboard – Trends

![Dashboard Stock Trends](screenshots/dashboard1.png)

### Product Management

![Products](screenshots/products.png)

### Order Management

![Orders](screenshots/orders.png)

### Stock Movement History

![Stock History](screenshots/stockhistory.png)

### Staff Management

![Staff Management](screenshots/staffmanage.png)

### Notifications

![Notifications](screenshots/notifications.png)

### User Profile

![Profile](screenshots/profile.png)

## AI-Assisted Development

The Code0 VS Code extension was used to review selected parts of the application, identify potential improvements, and support development. Suggestions were independently inspected, implemented where appropriate, and manually verified.

### Activity 1 — Backend Security Review

- **Tool:** Code0 VS Code Extension
- **Files analyzed:** `staffController.js`, `staffRoutes.js`, `authMiddleware.js`, `server.js`, and `user.js`.
- **Objective:** Evaluate staff-management API security, role-based authorization, data exposure, and error handling.
- **How Code0 helped:** Analyzed the authorization middleware, staff deletion query, and database response fields. Confirmed that only administrators could access staff-management endpoints and that deletion was restricted to staff accounts. Identified incorrect handling of malformed MongoDB ObjectIds.
- **Independent verification:** Inspected the controller and middleware implementation, updated the controller with ObjectId validation, and tested malformed and nonexistent IDs using Postman.
- **Outcome:** Malformed IDs now return HTTP 400, nonexistent staff IDs return HTTP 404, and unexpected server errors are logged. Backend syntax and Git whitespace checks passed.

### Activity 2 — Order and Inventory Transaction Review

- **Tool:** Code0 VS Code Extension
- **Files analyzed:** `orderController.js`, `order.js`, `stockMovement.js`, and related product stock implementation.
- **Objective:** Evaluate order processing, inventory consistency, transaction handling, and failure scenarios.
- **How Code0 helped:** Reviewed order creation and cancellation logic. Confirmed MongoDB transactions, atomic stock deductions, insufficient-stock validation, and stock restoration. Identified potential improvements in session cleanup, error status handling, and monetary precision.
- **Independent verification:**
  - Attempted to add 3 units when only 2 were available. The frontend correctly rejected the request.
  - Created an order for 2 units and verified that stock decreased from 2 to 0.
  - Cancelled the order and verified that stock was restored from 0 to 2.
  - Confirmed that cancelled orders cannot be cancelled again through the UI.
- **Outcome:** Core inventory deduction and restoration workflows passed manual testing. Additional backend edge-case and concurrent-order testing remains recommended.

### Activity 3 — Staff Management Frontend Review

- **Tool:** Code0 VS Code Extension
- **File analyzed:** `frontend/src/pages/Staff.jsx`
- **Objective:** Evaluate React component behavior, API integration, search, deletion, and UI error handling.
- **How Code0 helped:** Reviewed staff fetching, client-side search, delete confirmation, API handling, and UI states. Identified improvements for duplicate deletion prevention, fetch cleanup, and date validation.
- **Independent verification:** Tested staff listing and deletion using an admin account. Verified that successful deletion updates the UI and backend. Implemented a deletion loading state and tested that the Delete button becomes disabled while the request is processing.
- **Outcome:** Core staff management functionality passed manual testing. Duplicate deletion clicks are now prevented during API requests. Fetch cleanup and date validation remain potential improvements.

## Known Limitations

- Staff search currently uses client-side filtering and loads the staff list at once.
- Profile images are stored locally in the backend uploads directory; production deployment requires persistent file storage for reliable long-term persistence.
- Email-based password reset requires valid SMTP configuration.
- Testing currently focuses on manual API and frontend validation rather than a comprehensive automated test suite.

## Author

**Mohammed Karishma**

B.Tech – Electronics and Communication Engineering  
KL University

- **GitHub:** https://github.com/2300040100
- **LinkedIn:** https://www.linkedin.com/in/karishma-mohammed12/
