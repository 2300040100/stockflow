# StockFlow - Inventory & Order Management System

StockFlow is a MERN stack web application designed to manage products, inventory, staff, and customer orders through a centralized dashboard. It provides role-based access, automated stock management, order lifecycle tracking, and inventory insights.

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
|-- backend/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- uploads/
|   |-- server.js
|
|-- frontend/
|   |-- public/
|   |-- src/
|       |-- components/
|       |-- pages/
|       |-- services/
|
|-- .gitignore
|-- README.md
```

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


## Screenshots

### Sign In
![Sign In](screenshots/signinpage.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Dashboard - Trends
![Dashboard Stock_Trends](screenshots/dashboard1.png)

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

### Activity 1 — Backend Security Review

- **Tool:** CodeZero AI
- **Task:** Reviewed staff-management authorization, deletion constraints, response-field selection, and error handling.
- **Findings:** Confirmed admin-only access, staff-only deletion, and sensitive-field exclusion. Identified malformed staff IDs returning an incorrect 500 status.
- **Improvement:** Added MongoDB ObjectId validation and server-side error logging in the staff controller.
- **Verification:** Tested malformed IDs (400 Bad Request) and valid but nonexistent IDs (404 Not Found) using Postman.

### Activity 2 — Order and Inventory Transaction Review

- **Tool:** CodeZero AI
- **Task:** Reviewed order creation, cancellation, stock deduction, restoration, and MongoDB transaction handling.
- **Findings:** Confirmed atomic stock updates, insufficient-stock validation, and transactional rollback. Identified potential improvements in session cleanup, error status handling, and monetary precision.
- **Outcome:** Core order and inventory transaction logic passed the review. Further improvements were identified for investigation.

### Activity 3 — Staff Management Frontend Review

- **Tool:** CodeZero AI
- **Task:** Reviewed staff data fetching, search, delete confirmation, API handling, and UI states.
- **Findings:** Confirmed search, deletion, and error handling work correctly. Identified improvements for duplicate delete prevention, fetch cleanup, and date validation.
- **Outcome:** Core functionality passed the review. UI reliability improvements were identified.

## Author

**Mohammed Karishma**

B.Tech - Electronics and Communication Engineering
KL University

- GitHub: https://github.com/2300040100
- LinkedIn: https://www.linkedin.com/in/karishma-mohammed12/
