# Supabase RLS Troubleshooting Guide

If you encounter "row violates row-level security policy" errors, follow these steps to diagnose and fix the issue.

## 1. Check if RLS is Enabled
- Go to Supabase Dashboard -> Authentication -> Policies.
- Verify that RLS is marked as "Enabled" for both `gallery_images` and `storage.objects`.

## 2. Verify Policy Configuration
- Ensure policies are assigned to the correct roles (`public` for read, `authenticated` for write).
- Ensure the `USING` and `WITH CHECK` clauses are correct (e.g., `USING (true)`).
- For Storage, ensure `bucket_id = 'gallery-images'` is used.

## 3. Verify Authenticated Session
- RLS policies for writing require the user to be signed in.
- Open browser DevTools -> Application -> Local Storage.
- Check if `sb-<your-project-ref>-auth-token` exists and is valid.
- Check if `admin_session` exists. Note: Your custom `admin_session` must correspond to an actual Supabase Auth session for RLS to recognize the `authenticated` role.

## 4. Temporarily Disable RLS (For Testing Only)
If you cannot identify the issue, temporarily disable RLS to see if the operation succeeds: