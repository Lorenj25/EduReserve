# Supabase Setup Guide for EduReserve

This guide will help you set up Supabase as your database for the EduReserve system.

## Prerequisites
- A Supabase account (free tier is sufficient)
- Basic knowledge of the Supabase dashboard

## Step-by-Step Setup

### 1. Create a Supabase Project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Click **"New Project"**
3. Fill in the project details:
   - **Name**: EduReserve (or your preferred name)
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose a region closest to you
4. Click **"Create new project"**
5. Wait for the project to be provisioned (typically 1-2 minutes)

### 2. Get Your Database Connection String

1. In your Supabase project, go to **Settings** > **Database**
2. Scroll down to the **Connection String** section
3. Select **"URI"** tab
4. Copy the connection string (it looks like this):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxx.supabase.co:5432/postgres
   ```
5. Replace `[YOUR-PASSWORD]` with the password you created in Step 1

### 3. Update Your .env File

1. Open the `.env` file in your project root
2. Replace the placeholder `DATABASE_URL` with your actual connection string:
   ```env
   DATABASE_URL=postgresql://postgres:your-actual-password@db.xxxxxxxx.supabase.co:5432/postgres
   ```
3. Save the file

### 4. Run Database Setup Commands

Once you have your DATABASE_URL configured, run these commands in order:

```bash
# Generate Prisma client for PostgreSQL
bun run db:generate

# Push the schema to Supabase (creates tables)
bun run db:push

# Seed the database with initial data
bun run db:seed
```

### 5. Verify the Setup

1. Go to your Supabase Dashboard
2. Navigate to **Table Editor**
3. You should see three tables:
   - `Facility` - with 5 records (Computer Labs, Lecture Rooms, Masawa Hall)
   - `Equipment` - with 5 records (Projectors, Sound System, Chairs, Laptops)
   - `Booking` - empty (bookings will be created through the app)

## Troubleshooting

### Connection Error
If you see connection errors:
- Verify your DATABASE_URL is correct
- Check that you replaced `[YOUR-PASSWORD]` with your actual password
- Ensure your Supabase project is not paused (free tier projects auto-pause after inactivity)

### Migration Issues
If `bun run db:push` fails:
- Make sure your Supabase project is active
- Check that you have the correct DATABASE_URL format
- Try running `bun run db:generate` again first

### Seed Data Issues
If seeding fails:
- Ensure the tables were created successfully (check Table Editor in Supabase)
- Run `bun run db:push` again if needed
- Check the seed script for any errors

## Benefits of Using Supabase

- **Real-time Capabilities**: Supabase supports real-time subscriptions
- **PostgreSQL Features**: Full SQL support, triggers, functions
- **Built-in Authentication**: Ready-to-use auth system
- **Row Level Security**: Fine-grained access control
- **Auto-generated APIs**: REST and GraphQL APIs out of the box
- **Dashboard**: Beautiful UI for managing your database
- **Free Tier**: Generous free tier for development

## Next Steps

After setting up Supabase:
1. Start your development server: `bun run dev`
2. Open your app and test the functionality
3. All CRUD operations will now work with your Supabase database
4. Data will persist in the cloud and be accessible from anywhere

## Switching Back to SQLite (Optional)

If you need to switch back to SQLite:
1. Update `prisma/schema.prisma`: Change `provider = "postgresql"` to `provider = "sqlite"`
2. Update `.env`: Change `DATABASE_URL` back to `file:/home/z/my-project/db/custom.db`
3. Run: `bun run db:push` and `bun run db:seed`
