# Vercel Deployment Guide for EduReserve

Complete step-by-step guide to deploy EduReserve on Vercel without running code locally.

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

## 🚀 Step 3: Create a Vercel Account

1. Go to [https://vercel.com/signup](https://vercel.com/signup)
2. You can sign up with:
   - GitHub (recommended)
   - GitLab
   - Bitbucket
   - Email/Password
3. Complete the sign-up process
4. Verify your email if prompted

---

## 🚀 Step 4: Deploy on Vercel

### Method A: Deploy from GitHub (Recommended)

1. Go to [https://vercel.com/new](https://vercel.com/new)
   - Or click **"New Project"** in your Vercel dashboard

2. **Import Your Repository**:
   - Click **"Continue with GitHub"**
   - If this is your first time, you'll need to install the Vercel GitHub App
   - Click **"Install"** and grant access
   - Select your GitHub account

3. **Select Repository**:
   - Find and select your `edureserve` repository
   - Click **"Import"**

4. **Configure Project**:

   Vercel will auto-detect Next.js. Review these settings:

   - **Framework Preset**: Next.js (should be auto-detected)
   - **Root Directory**: `./` (leave as is)
   - **Build Command**: `npm run build` (auto-filled)
   - **Output Directory**: `.next` (auto-filled)
   - **Install Command**: `npm install` (auto-filled)

   If you need to change anything:
   - Click **"Edit"** next to "Framework Preset"
   - Select **"Next.js"** from the dropdown

5. **Project Name**:
   - Enter `edureserve` (or your preferred name)
   - This will be part of your URL: `https://edureserve.vercel.app`

6. Click **"Create Project"**

7. **Wait for Deployment**:
   - Vercel will automatically build and deploy your site
   - You'll see a real-time build log
   - This usually takes 2-3 minutes

8. **Deployment Complete!**
   - You'll see a green checkmark: **"Ready"**
   - Your site URL will be displayed

### Method B: Using Vercel CLI (Advanced)

If you prefer command-line:

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Follow the prompts
```

⚠️ **Note**: Method A (GitHub import) is recommended for automatic deployments.

---

## 🚀 Step 5: Add Environment Variable (DATABASE_URL)

This is CRITICAL - your app won't work without this!

### Option A: Add Before First Deployment

If you're still in the project creation screen:

1. In the "Environment Variables" section, click **"Add New"**
2. Fill in:
   - **Name**: `DATABASE_URL`
   - **Value**: Paste your Supabase connection string from Step 2
3. **Select Environments**: Choose **"All"** (Production, Preview, Development)
4. Click **"Add"**
5. Then click **"Create Project"** to deploy

### Option B: Add After Deployment

If you've already deployed:

1. Go to your project dashboard in Vercel
2. Click on **"Settings"** tab (top navigation)
3. In the left sidebar, click **"Environment Variables"**

4. Click **"Add New"**

5. Fill in:
   - **Key**: `DATABASE_URL`
   - **Value**: Paste your Supabase connection string
   - **Environments**: Select all three:
     - ✅ Production
     - ✅ Preview
     - ✅ Development
6. Click **"Add"**

7. **Save and Redeploy**:
   - After adding the variable, you'll see a prompt to redeploy
   - Click **"Redeploy"** or go to the "Deployments" tab
   - Find the latest deployment, click **"..."** menu
   - Click **"Redeploy"**

---

## 🚀 Step 6: Set Up Your Supabase Database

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

## 🚀 Step 7: Access Your Deployed Site

1. In Vercel, go to your project dashboard
2. At the top, you'll see your site URL, like:
   ```
   https://edureserve.vercel.app
   ```

3. Click the URL to open your live EduReserve app!
4. Test the features:
   - View facilities and equipment
   - Create a booking
   - Check that data is saved to Supabase

---

## 🔄 Step 8: Automatic Deployments (Future Updates)

Once deployed, any code changes you push to GitHub will automatically deploy!

### How It Works:
1. Make changes to your code locally
2. Commit and push:
   ```bash
   git add .
   git commit -m "Add new feature"
   git push
   ```
3. Vercel automatically detects the push
4. Builds and deploys your new version
5. You can monitor deployment in Vercel dashboard

### Preview Deployments:
- Every branch gets its own preview URL
- Create a branch: `git checkout -b new-feature`
- Push the branch
- Vercel creates a preview URL like: `https://edureserve-new-feature.vercel.app`
- Great for testing before merging to main

---

## 🎯 Quick Checklist

- [ ] Code pushed to GitHub
- [ ] Supabase project created
- [ ] DATABASE_URL copied from Supabase
- [ ] Vercel account created
- [ ] Vercel GitHub App installed
- [ ] Repository imported to Vercel
- [ ] Project deployed successfully
- [ ] DATABASE_URL environment variable added in Vercel
- [ ] Site redeployed after adding variable
- [ ] SQL script run in Supabase SQL Editor
- [ ] Verified tables and data in Supabase Table Editor
- [ ] Tested live application
- [ ] Tested creating a booking

---

## 💡 Vercel Tips

### Free Tier Limits
- **Bandwidth**: 100 GB/month
- **Build minutes**: 6,000 minutes/month
- **Deployments**: Unlimited
- **Projects**: Unlimited (for personal accounts)
- More info: [Vercel Pricing](https://vercel.com/pricing)

### Custom Domain (Optional)
1. In Vercel, go to your project **"Settings"**
2. Click **"Domains"** in the left sidebar
3. Click **"Add"**
4. Enter your domain (e.g., `edureserve.yourdomain.com`)
5. Follow the DNS instructions provided
6. Vercel automatically handles SSL certificates

### Project Visibility
- **Public**: Anyone can view (good for open source)
- **Private**: Only you can view (default for most projects)
- Change in project **"Settings"** > **"General"**

### Environment Variables Best Practices
- Use different values for Production, Preview, Development
- Never commit `.env` to Git
- Use `.env.example` as a reference (already in your project)
- Vercel encrypts all environment variables

### Branch Previews
- Every pull request/branch gets a preview URL
- Great for collaboration and testing
- Can be disabled in **"Settings"** > **"Git"**

---

## 🔧 Troubleshooting

### Problem: "Build failed" error

**Solution**:
1. Click on the failed deployment in **"Deployments"** tab
2. Check the build log for specific errors
3. Common issues:
   - Missing dependencies - check `package.json`
   - TypeScript errors - run `npm run lint` locally first
   - Build timeout - optimize build process if needed
4. Fix the issue, push to GitHub
5. Vercel will auto-redeploy

### Problem: "Database connection error" in app

**Solution**:
1. Verify `DATABASE_URL` is set in Vercel environment variables
2. Check that you replaced `[YOUR-PASSWORD]` with actual password
3. Make sure Supabase project is active (not paused)
4. Redeploy after fixing the environment variable
5. Check Vercel function logs for database errors

### Problem: Tables not found error

**Solution**:
1. Go to Supabase SQL Editor
2. Run the SQL script again (Step 6)
3. Check the Table Editor to verify tables exist
4. Make sure table names match exactly (case-sensitive)

### Problem: Data not saving

**Solution**:
1. Check Supabase Table Editor - is data appearing there?
2. Verify DATABASE_URL is correct
3. Check browser console for errors (F12)
4. View Vercel function logs:
   - Go to **"Deployments"** tab
   - Click on the deployment
   - Click **"View Function Logs"**

### Problem: Site loads but shows blank page

**Solution**:
1. Check build logs for errors
2. Verify all files are committed to GitHub
3. Check that `src/app/page.tsx` exists
4. Try redeploying from Vercel dashboard
5. Check if there are any JavaScript errors in browser console

### Problem: Environment variable not working

**Solution**:
1. Make sure variable name is exactly `DATABASE_URL` (case-sensitive)
2. Verify it's set for all environments (Production, Preview, Development)
3. Always redeploy after adding/changing environment variables
4. Check there are no extra spaces or newlines in the value
5. Verify the connection string format is correct

### Problem: "Command not found" during build

**Solution**:
1. Check the **"Build & Development Settings"** in Vercel
2. Make sure Node.js version is correct (18+ recommended)
3. Verify build command is `npm run build`
4. Check that `package.json` scripts are correct

### Problem: Preview deployments not working

**Solution**:
1. Go to **"Settings"** > **"Git"**
2. Make sure **"Preview Deployments"** is enabled
3. Check that branch is pushed to GitHub
4. Verify GitHub App has access to all branches

---

## 📊 Monitoring Your Site

### View Deployment Logs
1. Go to **"Deployments"** tab
2. Click on any deployment to see full logs
3. Check for errors, warnings, or build times

### Real-Time Logs
- For serverless functions/API routes:
- Go to a deployment
- Click **"View Function Logs"**
- See real-time request logs

### Analytics
1. Go to **"Analytics"** tab
2. See visitor stats, page views, bandwidth usage
3. Track performance metrics

---

## 🚀 Advanced Configuration

### Add vercel.json for Custom Settings

Create a `vercel.json` file in your project root:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "regions": ["iad1"],
  "env": {
    "DATABASE_URL": "@database-url"
  }
}
```

### Override Build Settings

In Vercel dashboard:
1. Go to **"Settings"** > **"General"**
2. Scroll to **"Build & Development Settings"**
3. Override:
   - **Framework Preset**
   - **Root Directory**
   - **Build Command**
   - **Output Directory**
   - **Install Command**

### Set Node.js Version

In Vercel dashboard:
1. Go to **"Settings"** > **"General"**
2. Scroll to **"Build & Development Settings"**
3. Set **"Node.js Version"** to `18.x` or `20.x`

Or create a `.nvmrc` file:
```
18
```

### Add Redirects

Create `vercel.json` with redirects:

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "/api/:path*"
    }
  ]
}
```

---

## 🎯 Vercel Features for Next.js

### Automatic Optimizations
Vercel automatically optimizes Next.js apps:
- ✅ Static page generation
- ✅ Image optimization
- ✅ Font optimization
- ✅ Script optimization
- ✅ CSS optimization

### Edge Functions
Deploy serverless functions at the edge:
```typescript
// app/api/hello/route.ts
export const runtime = 'edge'

export async function GET() {
  return Response.json({ message: 'Hello from Edge!' })
}
```

### Incremental Static Regeneration (ISR)
```typescript
// Revalidate every 60 seconds
export const revalidate = 60
```

---

## 🆚 Vercel vs Netlify Quick Comparison

| Feature | Vercel | Netlify |
|---------|--------|---------|
| Next.js Support | ⭐⭐⭐⭐⭐ (Created by Next.js team) | ⭐⭐⭐⭐ |
| Free Tier | 100GB bandwidth, 6000 build min | 100GB bandwidth, 300 build min |
| Build Speed | Very Fast | Fast |
| Edge Functions | Yes | Yes |
| Preview Deployments | Yes | Yes |
| Custom Domains | Yes | Yes |
| Analytics | Built-in | Built-in |

**Vercel is the official platform for Next.js!**

---

## 🎉 Success!

Your EduReserve app is now live on Vercel! 🚀

**What you have:**
- ✅ Live web application accessible globally
- ✅ Supabase database in the cloud
- ✅ Automatic deployments from GitHub
- ✅ Free hosting with Vercel
- ✅ HTTPS security included
- ✅ Fast Edge Network delivery
- ✅ Preview deployments for every branch
- ✅ Built-in analytics and monitoring

**Share your site:**
- Your Vercel URL: `https://edureserve.vercel.app`
- Share this link with users!

**Need to make updates?**
- Just push to GitHub
- Vercel auto-deploys your changes
- Preview changes on branch URLs before merging

---

## 📚 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js on Vercel Guide](https://vercel.com/docs/frameworks/nextjs)
- [Supabase Documentation](https://supabase.com/docs)
- [Vercel Environment Variables](https://vercel.com/docs/projects/environment-variables)
- [Vercel Git Integration](https://vercel.com/docs/deployments/git)
- [Vercel Analytics](https://vercel.com/analytics)

---

**Happy deploying! 🎊**
