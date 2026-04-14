# Netlify Deployment Guide for EduReserve

Complete step-by-step guide to deploy EduReserve on Netlify without running code locally.

---

## 📋 Prerequisites

Before you start, make sure you have:
- ✅ A GitHub account
- ✅ Your EduReserve code ready to push
- ✅ A Supabase account (free)

---

## 🚀 Step 1: Push Your Code to GitHub

### Option A: Using GitHub Website (Easiest - No Git Commands)

1. Go to [https://github.com/new](https://github.com/new)
2. **Repository name**: Enter `edureserve`
3. Make it **Public** or **Private** (your choice)
4. Click **"Create repository"**

5. **Upload your files**:
   - Click **"uploading an existing file"** link
   - Drag and drop your entire project folder here
   - Click **"Commit changes"** at the bottom

### Option B: Using Git Commands (If you have Git installed)

```bash
# Initialize Git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: EduReserve with Supabase"

# Add remote repository (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/edureserve.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

---

## 🚀 Step 2: Create a Supabase Project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Click **"New Project"**
3. Fill in the details:
   - **Name**: `edureserve` (or any name you like)
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose closest to you
4. Click **"Create new project"**
5. Wait 1-2 minutes for project to be ready

### Get Your Database URL

1. In your Supabase project, go to **Settings** > **Database**
2. Scroll down to **Connection String** section
3. Click on the **"URI"** tab
4. Copy the connection string (looks like this):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxx.supabase.co:5432/postgres
   ```
5. **Important**: Replace `[YOUR-PASSWORD]` with the password you created
6. Save this connection string - you'll need it soon!

---

## 🚀 Step 3: Create Netlify Account

1. Go to [https://app.netlify.com](https://app.netlify.com)
2. Click **"Sign up"**
3. You can sign up with:
   - GitHub (recommended)
   - Email/Password
   - GitLab
   - Bitbucket
4. Complete the sign-up process

---

## 🚀 Step 4: Deploy Your Site on Netlify

### Method A: Automatic Import from GitHub (Recommended)

1. In Netlify dashboard, click **"Add new site"** > **"Import an existing project"**

2. **Connect to GitHub**:
   - Click **"GitHub"**
   - Authorize Netlify to access your GitHub (if not already)
   - You might need to install Netlify's GitHub App

3. **Select Repository**:
   - Find and select your `edureserve` repository
   - Click **"Import site"**

4. **Configure Build Settings**:

   Netlify will try to auto-detect Next.js. If not, use these settings:

   - **Build command**:
     ```bash
     npm run build
     ```

   - **Publish directory**:
     ```
     .next
     ```

   - **Base directory**: Leave empty (unless your app is in a subfolder)

5. Click **"Deploy site"**

6. Wait for deployment to complete (usually 2-3 minutes)
   - You'll see a deployment log
   - When done, it will show: **"Published"**

### Method B: Manual Deploy (Drag and Drop)

If Method A doesn't work, try this:

1. **Create a Production Build Locally**:
   ```bash
   npm install
   npm run build
   ```

2. **Upload to Netlify**:
   - Go to [https://app.netlify.com/drop](https://app.netlify.com/drop)
   - Drag and drop your project folder
   - Netlify will deploy it

⚠️ **Note**: Method A (GitHub import) is better because it supports automatic updates.

---

## 🚀 Step 5: Add Environment Variable (DATABASE_URL)

This is CRITICAL - your app won't work without this!

1. In Netlify, go to your site dashboard
2. Click on **"Site configuration"** or **"Site settings"**

3. Find **"Environment variables"**:
   - Click on **"Environment variables"** in the left sidebar
   - Or go to **Build & deploy** > **Environment** > **Environment variables**

4. Click **"Add a variable"**

5. Fill in:
   - **Key**: `DATABASE_URL`
   - **Value**: Paste your Supabase connection string from Step 2

6. Click **"Save"**

7. **Select Environments**:
   - Make sure it's applied to:
     - ✅ Production
     - ✅ Preview
     - ✅ Development (optional)

8. Click **"Save"** again

---

## 🚀 Step 6: Redeploy to Apply Environment Variables

After adding the environment variable, you need to redeploy:

1. Go to **"Deploys"** tab
2. Find your latest deployment at the top
3. Click the **"..."** (three dots) menu on the right
4. Click **"Redeploy site"**
5. Confirm by clicking **"Redeploy"**
6. Wait for the deployment to complete

---

## 🚀 Step 7: Set Up Your Supabase Database

Now you need to create the tables and add initial data.

1. Go back to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your `edureserve` project
3. In the left sidebar, click **"SQL Editor"** (icon looks like a terminal)
4. Click **"New query"**
5. Copy and paste this SQL script:

```sql
-- Create Facility table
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

-- Create Equipment table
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

-- Create Booking table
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

-- Insert initial facilities
INSERT INTO "Facility" ("id", "controlId", "name", "type", "capacity", "location", "status")
VALUES
    (gen_random_uuid()::text, 'F001', 'Computer Lab A', 'Lab', 30, 'Building 2, Floor 1', 'Available'),
    (gen_random_uuid()::text, 'F002', 'Computer Lab B', 'Lab', 25, 'Building 2, Floor 2', 'Available'),
    (gen_random_uuid()::text, 'F003', 'Lecture Room 101', 'Lecture Room', 50, 'Building 1, Ground Floor', 'Available'),
    (gen_random_uuid()::text, 'F004', 'Lecture Room 102', 'Lecture Room', 40, 'Building 1, First Floor', 'Available'),
    (gen_random_uuid()::text, 'F005', 'Masawa Hall', 'Hall', 200, 'Main Building, Central Wing', 'Available')
ON CONFLICT ("controlId") DO NOTHING;

-- Insert initial equipment
INSERT INTO "Equipment" ("id", "controlId", "name", "category", "quantity", "availableQuantity", "condition")
VALUES
    (gen_random_uuid()::text, 'E001', 'Epson Projector X200', 'Audio-Visual', 5, 5, 'Good'),
    (gen_random_uuid()::text, 'E002', 'Sony Sound System Pro', 'Audio-Visual', 3, 3, 'Good'),
    (gen_random_uuid()::text, 'E003', 'Ergonomic Chair', 'Furniture', 100, 100, 'Good'),
    (gen_random_uuid()::text, 'E004', 'Dell Laptop Latitude 5520', 'Computing', 20, 20, 'Good'),
    (gen_random_uuid()::text, 'E005', 'HP Laptop ProBook 450', 'Computing', 15, 15, 'Good')
ON CONFLICT ("controlId") DO NOTHING;
```

6. Click **"Run"** (or press `Ctrl + Enter`)
7. You should see **"Success. No rows returned"** at the bottom

8. Verify the data:
   - Go to **"Table Editor"** in the left sidebar
   - You should see three tables: `Facility`, `Equipment`, `Booking`
   - Click each table to see the data

---

## 🚀 Step 8: Access Your Deployed Site

1. In Netlify, go to your site dashboard
2. At the top, you'll see your site URL, like:
   ```
   https://your-site-name.netlify.app
   ```

3. Click the URL to open your live EduReserve app!
4. Test the features:
   - View facilities and equipment
   - Create a booking
   - Check that data is saved to Supabase

---

## 🔄 Step 9: Automatic Deployments (Future Updates)

Once deployed, any code changes you push to GitHub will automatically deploy!

1. Make changes to your code locally
2. Commit and push:
   ```bash
   git add .
   git commit -m "Add new feature"
   git push
   ```
3. Netlify will automatically detect the push and deploy your updates
4. You can monitor the deployment in Netlify's **"Deploys"** tab

---

## 🎯 Quick Checklist

- [ ] Code pushed to GitHub
- [ ] Supabase project created
- [ ] DATABASE_URL copied from Supabase
- [ ] Netlify account created
- [ ] Site deployed from GitHub on Netlify
- [ ] DATABASE_URL environment variable added in Netlify
- [ ] Site redeployed after adding variable
- [ ] SQL script run in Supabase SQL Editor
- [ ] Verified tables and data in Supabase Table Editor
- [ ] Tested live application

---

## 💡 Netlify Tips

### Free Tier Limits
- **Bandwidth**: 100 GB/month
- **Build minutes**: 300 minutes/month
- **Sites**: Unlimited
- More info: [Netlify Pricing](https://www.netlify.com/pricing/)

### Custom Domain (Optional)
1. In Netlify, go to **"Domain management"**
2. Click **"Add custom domain"**
3. Enter your domain (e.g., `edureserve.yourdomain.com`)
4. Follow the DNS instructions provided

### Preview Deployments
- Netlify automatically creates preview deployments for:
  - Every pull request
  - Every branch (not just main)
- Great for testing before merging to production

### Branch Deploys
- You can deploy different branches to different URLs
- Go to **"Site configuration"** > **"Branches"**
- Add branches you want to deploy separately

---

## 🔧 Troubleshooting

### Problem: "Build failed" error

**Solution**:
1. Check the **"Deploys"** tab for error details
2. Common issues:
   - Missing `package.json` - make sure it's in your repo
   - Wrong build command - should be `npm run build`
   - Wrong publish directory - should be `.next`
3. Fix the issue, push to GitHub, and Netlify will auto-redeploy

### Problem: "Database connection error" in app

**Solution**:
1. Verify `DATABASE_URL` is set in Netlify environment variables
2. Check that you replaced `[YOUR-PASSWORD]` with actual password
3. Make sure Supabase project is active (not paused)
4. Redeploy after fixing the environment variable

### Problem: Tables not found error

**Solution**:
1. Go to Supabase SQL Editor
2. Run the SQL script again (Step 7)
3. Check the Table Editor to verify tables exist

### Problem: Data not saving

**Solution**:
1. Check Supabase Table Editor - is data appearing there?
2. Verify DATABASE_URL is correct
3. Check browser console for errors (F12)
4. Check Netlify function logs (if using API routes)

### Problem: Site loads but shows blank page

**Solution**:
1. Check build logs for errors
2. Verify all files are committed to GitHub
3. Try redeploying from Netlify dashboard
4. Check if `.env` is not committed (it shouldn't be)

### Problem: Environment variable not working

**Solution**:
1. Make sure variable name is exactly `DATABASE_URL` (case-sensitive)
2. Verify it's set for all environments (Production, Preview)
3. Always redeploy after adding/changing environment variables
4. Check there are no extra spaces in the value

---

## 📊 Monitoring Your Site

### View Deployment Logs
1. Go to **"Deploys"** tab
2. Click on any deployment to see full logs
3. Check for errors or warnings

### Site Analytics
1. Go to **"Analytics"** in Netlify dashboard
2. See visitor stats, bandwidth usage, etc.

### Function Logs (if using Netlify Functions)
1. Go to **"Functions"** tab
2. View logs for your serverless functions

---

## 🚀 Advanced Configuration

### Add netlify.toml for Build Settings

Create a `netlify.toml` file in your project root:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NODE_VERSION = "18"
```

Commit this file to Git for consistent builds.

### Redirect Rules

Add redirects in `netlify.toml`:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## 🎉 Success!

Your EduReserve app is now live on Netlify! 🚀

**What you have:**
- ✅ Live web application accessible globally
- ✅ Supabase database in the cloud
- ✅ Automatic deployments from GitHub
- ✅ Free hosting with Netlify
- ✅ HTTPS security included
- ✅ Fast CDN delivery

**Share your site:**
- Your Netlify URL: `https://your-site-name.netlify.app`
- Share this link with users!

**Need to make updates?**
- Just push to GitHub
- Netlify auto-deploys your changes

---

## 📚 Additional Resources

- [Netlify Documentation](https://docs.netlify.com/)
- [Netlify Next.js Guide](https://docs.netlify.com/configure-builds/common-configurations/nextjs/)
- [Supabase Documentation](https://supabase.com/docs)
- [GitHub Documentation](https://docs.github.com/)

---

**Happy deploying! 🎊**
