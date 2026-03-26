# Supabase Setup Guide for Horizons Environment

This guide explains how to properly configure your Supabase connection so that your application can securely interact with your database.

## 1. Getting Your Supabase Credentials
To connect your app to Supabase, you need two pieces of information: the Project URL and the anon/public key.
1. Log in to your [Supabase Dashboard](https://app.supabase.com/).
2. Select your project.
3. In the left sidebar, click on the **⚙️ Settings** icon.
4. Select **API** under the Configuration section.
5. Under **Project URL**, copy the URL (e.g., `https://xyzcompany.supabase.co`).
6. Under **Project API Keys**, copy the `anon` `public` key.

## 2. Setting Environment Variables in Horizons
You must set these values securely in your Horizons environment.
1. Open your project in the Horizons dashboard.
2. Locate the **Environment Variables** or **Secrets** settings for your environment.
3. Add a new variable named `VITE_SUPABASE_URL` and paste your Project URL.
4. Add another new variable named `VITE_SUPABASE_ANON_KEY` and paste your anon key.
5. Save your changes and restart/rebuild your environment to apply them.

## 3. Example Format
Your environment variables should look exactly like this (without quotes):
- `VITE_SUPABASE_URL=https://your-unique-project-id.supabase.co`
- `VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-long-jwt-token-string-here`

## 4. Verifying the Setup
Once your variables are set and the app is running, open your browser's Developer Tools (F12 or Right-Click -> Inspect) and check the **Console** tab.
You should see output similar to this: