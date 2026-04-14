# Deployment Guide for EduReserve

This guide shows you how to deploy your EduReserve application **without running code locally**. All deployment options handle the build process automatically.

---

## 🚀 Option 1: Vercel (Recommended)

**Best for**: Next.js applications, free tier available, automatic deployments

### Prerequisites
- Your code pushed to GitHub, GitLab, or Bitbucket
- A Supabase project with your database set up

### Steps:

#### 1. Push Your Code to GitHub
```bash
# Initialize Git if not already done
git init
git add .
git commit -m "Initial commit: EduReserve with Supabase"

# Create a repository on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/edureserve.git
git branch -M main
git push -u origin main
```

#### 2. Create a Supabase Project
- Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
- Create a new project (free tier is sufficient)
- Go to **Settings** > **Database** > **Connection String**
- Copy the **URI** format connection string (save this!)

#### 3. Deploy on Vercel
1. Go to [https://vercel.com](https://vercel.com)
2. Click **"New Project"**
3. Import your repository from GitHub
4. **Framework Preset**: Select "Next.js" (auto-detected)
5. **Project Name**: Enter `edureserve` (or your preferred name)
6. Click **"Create Project"**

#### 4. Add Environment Variables in Vercel
1. After creating the project, go to **Settings** > **Environment Variables**
2. Click **"Add New"**
3. Add the following environment variable:
   - **Name**: `DATABASE_URL`
   - **Value**: Your Supabase connection string (from step 2)
   - **Environments**: Select All (Production, Preview, Development)
4. Click **"Save"**

#### 5. Redeploy to Apply Environment Variables
1. Go to **Deployments** tab
2. Click the **"..."** (three dots) menu on the latest deployment
3. Click **"Redeploy"**
4. Wait for the deployment to complete

#### 6. Set Up Your Supabase Database
1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Click **"New Query"** and paste the following:

```sql
-- Create tables
CREATE TABLE IF NOT EXISTS "Facility" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "controlId" TEXT NOT NULL UNIQUE,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "location" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Available',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE IF NOT EXISTS "Equipment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "controlId" TEXT NOT NULL UNIQUE,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "availableQuantity" INTEGER NOT NULL,
    "condition" TEXT NOT NULL DEFAULT 'Good',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE IF NOT EXISTS "Booking" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "controlId" TEXT NOT NULL UNIQUE,
    "resourceType" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "resourceName" TEXT NOT NULL,
    "bookedBy" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Confirmed',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- Insert facilities
INSERT INTO "Facility" ("id", "controlId", "name", "type", "capacity", "location", "status")
VALUES
    (cuid(), 'F001', 'Computer Lab A', 'Lab', 30, 'Building 2, Floor 1', 'Available'),
    (cuid(), 'F002', 'Computer Lab B', 'Lab', 25, 'Building 2, Floor 2', 'Available'),
    (cuid(), 'F003', 'Lecture Room 101', 'Lecture Room', 50, 'Building 1, Ground Floor', 'Available'),
    (cuid(), 'F004', 'Lecture Room 102', 'Lecture Room', 40, 'Building 1, First Floor', 'Available'),
    (cuid(), 'F005', 'Masawa Hall', 'Hall', 200, 'Main Building, Central Wing', 'Available');

-- Insert equipment
INSERT INTO "Equipment" ("id", "controlId", "name", "category", "quantity", "availableQuantity", "condition")
VALUES
    (cuid(), 'E001', 'Epson Projector X200', 'Audio-Visual', 5, 5, 'Good'),
    (cuid(), 'E002', 'Sony Sound System Pro', 'Audio-Visual', 3, 3, 'Good'),
    (cuid(), 'E003', 'Ergonomic Chair', 'Furniture', 100, 100, 'Good'),
    (cuid(), 'E004', 'Dell Laptop Latitude 5520', 'Computing', 20, 20, 'Good'),
    (cuid(), 'E005', 'HP Laptop ProBook 450', 'Computing', 15, 15, 'Good');
```

4. Click **"Run"** to execute the SQL

#### 7. Access Your Deployed App
- Vercel will provide a URL like: `https://edureserve.vercel.app`
- Click the link to access your live application!

---

## 🚀 Option 2: Netlify

**Best for**: Easy setup, generous free tier

### Steps:

#### 1. Push Your Code to GitHub
Same as Vercel (see Option 1, Step 1)

#### 2. Create a Supabase Project
Same as Vercel (see Option 1, Step 2)

#### 3. Deploy on Netlify
1. Go to [https://app.netlify.com](https://app.netlify.com)
2. Click **"Add new site"** > **"Import an existing project"**
3. Connect to GitHub and select your repository
4. **Build command**: `npm run build`
5. **Publish directory**: `.next`
6. Click **"Deploy site"**

#### 4. Add Environment Variables
1. Go to **Site settings** > **Environment variables**
2. Add `DATABASE_URL` with your Supabase connection string
3. Redeploy the site

#### 5. Set Up Database
Same as Vercel (see Option 1, Step 6)

---

## 🚀 Option 3: Railway

**Best for**: Full-stack apps with databases included

### Steps:

#### 1. Push Your Code to GitHub
Same as Vercel (see Option 1, Step 1)

#### 2. Deploy on Railway
1. Go to [https://railway.app](https://railway.app)
2. Click **"New Project"** > **"Deploy from GitHub repo"**
3. Select your repository
4. Railway will auto-detect Next.js
5. Click **"Deploy Now"**

#### 3. Add Supabase
1. Click **"New Service"** > **"Database"** > **"Add Supabase"**
2. Or add your existing Supabase connection string as an environment variable
3. Add `DATABASE_URL` with your Supabase connection string

#### 4. Set Up Database
Same as Vercel (see Option 1, Step 6)

---

## 🚀 Option 4: Render

**Best for**: Simple deployment, good free tier

### Steps:

#### 1. Push Your Code to GitHub
Same as Vercel (see Option 1, Step 1)

#### 2. Deploy on Render
1. Go to [https://render.com](https://render.com)
2. Click **"New +"** > **"Web Service"**
3. Connect to GitHub and select your repository
4. **Environment**: `Node`
5. **Build Command**: `npm run build`
6. **Start Command**: `npm start`
7. Click **"Create Web Service"**

#### 3. Add Environment Variables
1. In the service settings, add `DATABASE_URL` with your Supabase connection string
2. Redeploy the service

#### 4. Set Up Database
Same as Vercel (see Option 1, Step 6)

---

## 🚀 Option 5: DigitalOcean App Platform

**Best for**: Scalable production apps

### Steps:

#### 1. Push Your Code to GitHub
Same as Vercel (see Option 1, Step 1)

#### 2. Create Supabase Project
Same as Vercel (see Option 1, Step 2)

#### 3. Deploy on DigitalOcean
1. Go to [https://cloud.digitalocean.com/apps](https://cloud.digitalocean.com/apps)
2. Click **"Create App"**
3. Connect to GitHub and select your repository
4. Configure:
   - **Build Command**: `npm run build`
   - **Run Command**: `npm start`
5. Click **"Create App"**

#### 4. Add Environment Variables
1. Go to **Settings** > **Environment Variables**
2. Add `DATABASE_URL` with your Supabase connection string
3. Redeploy the app

#### 5. Set Up Database
Same as Vercel (see Option 1, Step 6)

---

## 📋 Quick Summary - Recommended Path

For the **easiest deployment without running code**:

1. **Push code to GitHub**
2. **Create a Supabase project** (free)
3. **Deploy on Vercel** (free, automatic Next.js detection)
4. **Add DATABASE_URL environment variable** in Vercel
5. **Run SQL script** in Supabase SQL Editor to set up tables and data
6. **Access your live app** at the Vercel URL

## 💡 Tips for Deployment

### 1. Keep Your Database URL Secure
- Never commit `.env` to Git
- Always add environment variables in the deployment platform
- Use `.env.example` as a reference (already included in your project)

### 2. Verify Deployment
- Check the deployment logs for any errors
- Test CRUD operations on your live app
- Verify data is being saved to Supabase

### 3. Custom Domain (Optional)
- Most platforms support custom domains
- Vercel: Go to **Settings** > **Domains**
- Netlify: Go to **Domain management**

### 4. Automatic Deployments
- Push to your main branch → automatic deployment
- Enable preview deployments for pull requests
- Great for testing before production

## 🔧 Troubleshooting

### Build Fails
- Check deployment logs for errors
- Ensure `package.json` has all dependencies
- Verify the build command is correct

### Database Connection Error
- Verify `DATABASE_URL` is correctly set
- Check Supabase project is active (not paused)
- Ensure the connection string format is correct

### Tables Not Found
- Run the SQL setup script in Supabase SQL Editor
- Check the table names match the schema
- Verify the SQL was executed successfully

### Environment Variables Not Working
- Redeploy after adding variables
- Check variable name spelling (case-sensitive)
- Verify the variable is set for all environments

## 🎯 Recommended Choice

**Vercel + Supabase** is the best combination for:

- ✅ Zero configuration for Next.js
- ✅ Automatic builds from Git
- ✅ Free tier with generous limits
- ✅ Fast global CDN
- ✅ Easy environment variable management
- ✅ Preview deployments for every branch
- ✅ Automatic HTTPS
- ✅ Custom domain support

## 📚 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Netlify Documentation](https://docs.netlify.com)
- [Railway Documentation](https://docs.railway.app)

---

## 🚀 Quick Start Checklist

- [ ] Push code to GitHub
- [ ] Create Supabase project
- [ ] Get DATABASE_URL from Supabase
- [ ] Deploy on Vercel (or your chosen platform)
- [ ] Add DATABASE_URL environment variable
- [ ] Run SQL setup script in Supabase
- [ ] Test the deployed application
- [ ] Share the URL with users!

---

Your EduReserve application is now ready to deploy without running any code locally! 🎉
