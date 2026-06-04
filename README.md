# Nova Shop - E-Commerce MERN Stack Application

## Project Description

Nova Shop is a full-stack e-commerce web application built with the MERN (MongoDB, Express.js, React.js, Node.js) technology stack. The application provides a complete online shopping experience with user authentication, product browsing, shopping cart management, and order processing.

### Website Functionalities

1. **User Authentication**
   - User registration with validation
   - User login/logout with session management
   - Secure password hashing using bcryptjs
   - Session-based authentication

2. **Product Management**
   - Browse products by category (Electronics, Fashion, Home, Beauty, Sports)
   - View product details (name, price, description, rating, stock status)
   - Filter and sort products
   - Real-time product quantity tracking

3. **Shopping Cart**
   - Add/remove items from cart
   - Update item quantities
   - Session-based cart persistence
   - Cart total calculation with shipping and discounts

4. **Order Processing**
   - Place orders with checkout functionality
   - Automatic product quantity reduction upon purchase
   - Order history tracking
   - Multiple delivery options (Standard, Express, Next Day)
   - Coupon code support (NOVA10, SAVE20, STUDENT15)

5. **Responsive Design**
   - Mobile-friendly interface
   - Responsive navigation and layouts
   - Optimized for all screen sizes

## Technology Stack

- **Frontend**: React.js 18.2.0, React Router DOM 6.16.0, Axios 1.5.0
- **Backend**: Node.js, Express.js 4.18.2
- **Database**: MongoDB with Mongoose 7.5.0
- **Session Management**: express-session 1.17.3
- **Authentication**: bcryptjs 2.4.3
- **Styling**: Custom CSS with responsive design

## Installation Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher) - Install from [MongoDB Download](https://www.mongodb.com/try/download/community)
- npm or yarn package manager

### Step 1: Clone or Download the Project

Extract the project files to your desired location.

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nova_shop
SESSION_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Step 4: Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
```bash
# MongoDB should start automatically as a service
# Or run: mongod
```

**macOS/Linux:**
```bash
sudo systemctl start mongod
# Or: mongod
```

### Step 5: Seed the Database (Optional)

Populate the database with sample products:

```bash
cd backend
npm run seed
```

### Step 6: Start the Backend Server

```bash
cd backend
npm start
# Or for development with auto-reload:
npm run dev
```

The backend server will run on `http://localhost:5000`

### Step 7: Install Frontend Dependencies

Open a new terminal window:

```bash
cd frontend
npm install
```

### Step 8: Start the Frontend Development Server

```bash
cd frontend
npm start
```

The frontend will automatically open in your browser at `http://localhost:3000`

## Running the Website Locally

1. **Start MongoDB** (if not already running)
2. **Start Backend**: `cd backend && npm start`
3. **Start Frontend**: `cd frontend && npm start`
4. **Access the application**: Open `http://localhost:3000` in your browser

## Remote Access Information

### Default Configuration

- **Frontend URL**: `http://localhost:3000`
- **Backend API URL**: `http://localhost:5000`
- **MongoDB Connection**: `mongodb://localhost:27017/nova_shop`

### For Remote Deployment

To deploy remotely, update the following:

1. **Backend `.env` file**:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://your-remote-mongodb-uri/nova_shop
   FRONTEND_URL=http://your-frontend-domain.com
   SESSION_SECRET=your-production-secret-key
   NODE_ENV=production
   ```

2. **Frontend API Configuration**: Update axios base URL in `frontend/src/context/*.js` files if needed

### Test User Credentials

After seeding the database, you can create a test account:

1. Navigate to `/login` page
2. Click "Register" tab
3. Fill in the registration form:
   - First Name: Test
   - Last Name: User
   - Email: test@example.com
   - Phone: +44 7911 123456
   - Password: Test1234
   - Confirm Password: Test1234

Or use the registration API endpoint directly.

## Project Structure

```
ecommerce project/
├── backend/
│   ├── models/
│   │   ├── User.js          # User model with authentication
│   │   ├── Product.js       # Product model
│   │   └── Order.js         # Order model
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── products.js     # Product routes
│   │   ├── cart.js         # Cart routes
│   │   └── orders.js       # Order routes
│   ├── scripts/
│   │   └── seedDatabase.js # Database seeding script
│   ├── server.js           # Express server setup
│   ├── package.json        # Backend dependencies
│   └── .env                # Environment variables (create this)
├── frontend/
│   ├── public/
│   │   └── index.html      # HTML template
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js   # Navigation component
│   │   │   ├── Footer.js   # Footer component
│   │   │   └── ProductCard.js # Product card component
│   │   ├── context/
│   │   │   ├── AuthContext.js # Authentication context
│   │   │   └── CartContext.js # Cart context
│   │   ├── pages/
│   │   │   ├── Home.js     # Home page
│   │   │   ├── Products.js # Products page
│   │   │   ├── Cart.js     # Cart page
│   │   │   └── Login.js     # Login/Register page
│   │   ├── App.js          # Main App component
│   │   ├── index.js        # React entry point
│   │   └── index.css       # Styles
│   └── package.json       # Frontend dependencies
├── database/
│   └── nova_shop_database.json # Database structure and sample data
└── README.md               # This file
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products (with optional query params: category, minPrice, maxPrice, sort)
- `GET /api/products/:productId` - Get single product
- `PATCH /api/products/:productId/quantity` - Update product quantity (admin)

### Cart
- `GET /api/cart` - Get cart items
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update cart item quantity
- `DELETE /api/cart/remove/:productId` - Remove item from cart
- `DELETE /api/cart/clear` - Clear cart

### Orders
- `POST /api/orders` - Create new order (reduces product quantities)
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:orderId` - Get single order

## Key Features Implementation

### Database Design (15%)
- ✅ Proper MongoDB schema design with Mongoose
- ✅ User, Product, and Order collections
- ✅ Relationships: Users → Orders (One-to-Many)
- ✅ Indexes for performance optimization

### Data Population (15%)
- ✅ Products loaded from database
- ✅ Dynamic product display on frontend
- ✅ Real-time cart updates
- ✅ User authentication data persistence

### Data Updates (20%)
- ✅ Product quantities automatically reduced when orders are placed
- ✅ Stock status (inStock) updated based on quantity
- ✅ Cart updates reflected in session
- ✅ Order creation updates multiple collections

### Responsive Design (10%)
- ✅ Mobile-first CSS approach
- ✅ Responsive navigation (hamburger menu)
- ✅ Flexible grid layouts
- ✅ Responsive product cards and cart

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod` or check service status
- Verify connection string in `.env` file
- Check MongoDB port (default: 27017)

### Port Already in Use
- Backend: Change `PORT` in `.env` file
- Frontend: React will prompt to use a different port

### Session Issues
- Clear browser cookies
- Ensure `SESSION_SECRET` is set in `.env`
- Check CORS configuration in `server.js`

### Build Issues
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Check Node.js version compatibility

## Development Notes

- Cart is managed server-side using express-session
- Product quantities are validated before order placement
- Passwords are hashed using bcryptjs (10 rounds)
- CORS is configured to allow frontend-backend communication
- All API responses include proper error handling

## License

This project is created for educational purposes (CMP7246 — Web Application Development).

## Contact

For issues or questions, please refer to the project documentation or contact the development team.

---

**Note**: This is a development version. For production deployment, ensure:
- Strong `SESSION_SECRET` is set
- MongoDB connection uses authentication
- HTTPS is enabled
- Environment variables are properly secured
- Error handling is comprehensive
