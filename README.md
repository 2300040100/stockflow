
# StockFlow – Inventory & Order Management System

StockFlow is a MERN stack web application designed to manage products, inventory, and customer orders through a centralized dashboard. It provides role-based access, automated stock management, and order lifecycle tracking.

## Features

### Dashboard
- Overview of total products, orders, stock, and order value.
- Inventory health indicators and low-stock alerts.
- Product category insights.
- Recent orders overview.

### Product Management
- Create, view, update, and delete products.
- Search products and filter by category.
- Admin-only product management.
- Staff users have read-only product access.

### Order Management
- Create orders containing multiple products.
- Automatic stock deduction when an order is placed.
- Validate product availability and quantities.
- Track order status through defined stages.
- Restore stock when an order is cancelled.
- MongoDB transactions to prevent partial stock updates.

### Authentication & Authorization
- User registration and login.
- JWT-based authentication.
- Admin and Staff roles.
- Forgot-password functionality.
- Email-based password reset with expiring tokens.

## Tech Stack

**Frontend**
- React
- Vite
- React Router
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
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
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
└── README.md
```

## Getting Started

### Prerequisites
- Node.js and npm
- MongoDB configured as a replica set
- Git

### 1. Clone the Repository

```bash
git clone <git clone https://github.com/2300040100/stockflow.git>
cd stockFlow
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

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

Configure the environment variables with your own values. Never commit your `.env` file.

Start the backend server:

```bash
node server.js
```

The backend runs at:

`http://localhost:5000`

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
| GET | `/api/products` | Get all products |
| POST | `/api/products` | Create a product |
| GET | `/api/products/:id` | Get product by ID |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |
| GET | `/api/orders` | Get all orders |
| POST | `/api/orders` | Create an order |
| GET | `/api/orders/:id` | Get order by ID |
| PATCH | `/api/orders/:id/status` | Update order status |

Protected routes require a valid JWT. Product creation, updating, and deletion are restricted to Admin users.

## Inventory Consistency

StockFlow uses MongoDB transactions when creating and cancelling orders. Stock changes and order updates succeed together or roll back together if an operation fails.

MongoDB must be configured as a replica set to support transactions.

## Security

- Passwords are hashed using bcryptjs.
- JWT protects authenticated routes.
- Role-based authorization restricts administrative operations.
- Password reset tokens are securely hashed and expire after 15 minutes.
- Environment variables are used for sensitive configuration.

## Future Enhancements

- Stock movement history.
- CSV/Excel export.
- Enhanced sales analytics.

## Author
**Mohammed Karishma**

B.Tech – Electronics and Communication Engineering
KL University

- GitHub: https://github.com/2300040100
- LinkedIn: https://www.linkedin.com/in/karishma-mohammed12/
