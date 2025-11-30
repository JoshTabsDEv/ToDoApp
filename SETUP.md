# Quick Setup Guide

## 1. Install Dependencies

```bash
npm install
```

## 2. Set Up Database

### Option A: Digital Ocean Managed Database

1. Create a MySQL database on Digital Ocean
2. Get connection details from the database dashboard
3. Run the schema:

```bash
mysql -h YOUR_HOST -P 25060 -u YOUR_USER -p YOUR_DATABASE < schema.sql
```

### Option B: Local MySQL

```bash
mysql -u root -p < schema.sql
```

## 3. Create Admin User

Run the script to create an admin user:

```bash
npm run create-admin
```

Follow the prompts to set username and password. Copy the generated SQL and run it in your database.

## 4. Configure Environment

Copy `.env.example` to `.env.local` and fill in:

```env
DATABASE_HOST=your-host
DATABASE_PORT=25060
DATABASE_USER=your-user
DATABASE_PASSWORD=your-password
DATABASE_NAME=todo_app
DATABASE_SSL=true

JWT_SECRET=generate-a-random-secret-key
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-another-random-secret-key

GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## 5. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials
3. Add redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Copy Client ID and Secret to `.env.local`

## 6. Run the App

```bash
npm run dev
```

Visit `http://localhost:3000`

## Default Access

- **Admin**: Login with username/password (created via script)
- **Viewer**: Sign in with Google (view-only access)

