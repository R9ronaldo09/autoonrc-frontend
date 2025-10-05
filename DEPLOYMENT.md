# Deployment Guide

This guide provides instructions for deploying this Next.js application to either Vercel or Netlify.

## Prerequisites

- Node.js 18 or later
- npm or yarn
- Git repository with your code
- A Vercel or Netlify account

## Environment Variables

The following environment variables need to be set in your deployment platform:

- \`NEXT_PUBLIC_API_URL\`: Your production API URL

## Deploying to Vercel

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)

2. Connect your repository to Vercel:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your Git repository
   - Select the frontend directory as the root directory

3. Configure your project:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: \`npm run build\`
   - Output Directory: .next

4. Add environment variables:
   - Go to Project Settings > Environment Variables
   - Add \`NEXT_PUBLIC_API_URL\` with your production API URL

5. Deploy:
   - Click "Deploy"
   - Vercel will automatically build and deploy your application

## Deploying to Netlify

1. Push your code to a Git repository

2. Connect your repository to Netlify:
   - Go to [netlify.com](https://netlify.com)
   - Click "New site from Git"
   - Choose your repository
   - Select the frontend directory as the root directory

3. Configure your build settings:
   - Build Command: \`npm run build\`
   - Publish Directory: .next
   - Node.js version: 18.x

4. Add environment variables:
   - Go to Site Settings > Environment variables
   - Add \`NEXT_PUBLIC_API_URL\` with your production API URL

5. Deploy:
   - Click "Deploy site"
   - Netlify will build and deploy your application

## Setting up a Custom Domain

### On Vercel:
1. Go to Project Settings > Domains
2. Click "Add Domain"
3. Follow the DNS configuration instructions

### On Netlify:
1. Go to Site Settings > Domain Management
2. Click "Add custom domain"
3. Follow the DNS configuration instructions

## Post-Deployment Checklist

1. Verify that your application loads correctly
2. Test all main functionality:
   - Authentication
   - API calls
   - Form submissions
   - File uploads
3. Check console for any errors
4. Test responsive design on different devices
5. Verify SSL/HTTPS is working
6. Check performance using Lighthouse

## Troubleshooting

### Common Issues:

1. API Connection Issues:
   - Verify \`NEXT_PUBLIC_API_URL\` is set correctly
   - Check CORS configuration on your API
   - Verify SSL certificates if using HTTPS

2. Build Failures:
   - Check build logs for errors
   - Verify Node.js version
   - Check for missing dependencies

3. 404 Errors:
   - Verify routing configuration
   - Check redirects in vercel.json/netlify.toml

For additional support:
- Vercel Documentation: https://vercel.com/docs
- Netlify Documentation: https://docs.netlify.com