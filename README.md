# Todo App - Next.js + MySQL

A simple Todo application built with Next.js and MySQL, featuring admin authentication for CRUD operations and Google OAuth for view-only access.

## Features

- ✅ CRUD operations for todos (Create, Read, Update, Delete)
- 🔐 Admin login with JWT authentication (full CRUD access)
- 🔍 Google OAuth for view-only access
- 🗄️ MySQL database (Digital Ocean ready)
- 🎨 Modern UI with Tailwind CSS

## Prerequisites

- Node.js 18+ installed
- MySQL database (Digital Ocean Managed Database or local)
- Google OAuth credentials (for view-only access)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

#### For Digital Ocean Managed Database:

1. Create a MySQL database on Digital Ocean
2. Note down your connection details:
   - Host (usually ends with `.db.ondigitalocean.com`)
   - Port (usually `25060` for SSL connections)
   - Username
   - Password
   - Database name

3. Run the schema file to create tables:

```bash
mysql -h YOUR_HOST -P 25060 -u YOUR_USER -p YOUR_DATABASE < schema.sql
```

Or connect via your database client and run the SQL from `schema.sql`.

#### For Local MySQL:

```bash
mysql -u root -p < schema.sql
```

### 3. Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database Configuration
DATABASE_HOST=your-db-host.db.ondigitalocean.com
DATABASE_PORT=25060
DATABASE_USER=your-db-user
DATABASE_PASSWORD=your-db-password
DATABASE_NAME=todo_app
DATABASE_SSL=true

# JWT Secret for Admin Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-change-this-in-production

# Google OAuth (for view-only access)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### 4. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Set application type to "Web application"
6. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
7. Copy the Client ID and Client Secret to your `.env.local` file

### 5. Create Admin User

The schema includes a default admin user. To create a proper admin password:

1. Run this script to generate a password hash:

```javascript
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('your-password', 10);
console.log(hash);
```

2. Update the `users` table with the new hash:

```sql
UPDATE users SET password_hash = 'YOUR_HASH_HERE' WHERE username = 'admin';
```

**Default admin credentials (change immediately!):**
- Username: `admin`
- Password: `admin123` (you need to update this)

### 6. Run the Application

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

The app will be available at `http://localhost:3000`

## Usage

### Admin Login (CRUD Access)
- Go to `/login`
- Enter admin username and password
- Full access to create, read, update, and delete todos

### Google OAuth (View Only)
- Go to `/login`
- Click "Sign in with Google"
- View todos only (no create, update, or delete)

## Project Structure

```
├── pages/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login.ts          # Admin login endpoint
│   │   │   ├── me.ts             # Get current user
│   │   │   └── [...nextauth].ts  # NextAuth Google OAuth
│   │   └── todos/
│   │       ├── index.ts          # GET all, POST new todo
│   │       └── [id].ts           # GET, PUT, DELETE single todo
│   ├── _app.tsx                  # App wrapper with SessionProvider
│   ├── index.tsx                 # Main todo list page
│   └── login.tsx                 # Login page
├── lib/
│   ├── db.ts                     # MySQL connection pool
│   ├── auth.ts                   # Admin authentication utilities
│   └── middleware.ts            # Auth middleware
├── styles/
│   └── globals.css               # Global styles with Tailwind
├── schema.sql                    # Database schema
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/me` - Get current user info

### Todos (require authentication)
- `GET /api/todos` - Get all todos
- `POST /api/todos` - Create todo (admin only)
- `GET /api/todos/[id]` - Get single todo
- `PUT /api/todos/[id]` - Update todo (admin only)
- `DELETE /api/todos/[id]` - Delete todo (admin only)

## Security Notes

- Change default admin password immediately
- Use strong JWT_SECRET and NEXTAUTH_SECRET in production
- Enable SSL for database connections in production
- Use environment variables for all sensitive data
- Never commit `.env.local` to version control

## Digital Ocean Deployment

This app is ready for Digital Ocean deployment:

1. Use Digital Ocean App Platform or Droplets
2. Connect to Digital Ocean Managed MySQL Database
3. Set environment variables in your deployment settings
4. The schema is optimized for Digital Ocean MySQL

## License

MIT

