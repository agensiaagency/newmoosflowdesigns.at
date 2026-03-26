# Supabase RLS Setup Guide

This document contains the SQL statements required to configure Row Level Security (RLS) for your Supabase project.

## 1. Storage Bucket Policies (gallery-images)

Run these in the Supabase SQL Editor to allow public read access and authenticated upload/update/delete access to the `gallery-images` bucket.