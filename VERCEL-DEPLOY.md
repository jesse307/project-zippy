# Deploy to Vercel

This project is now ready to deploy to Vercel with HTTPS and serverless functions.

## Quick Deploy

1. **Push to GitHub** (if not already):
   ```bash
   git init
   git add .
   git commit -m "Ready for Vercel deployment"
   git remote add origin your-github-repo-url
   git push -u origin main
   ```

2. **Deploy to Vercel**:
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Framework Preset: **Vite**
   - Root Directory: Leave empty (uses root)
   - Build Command: `cd client && npm install && npm run build`
   - Output Directory: `client/dist`

3. **Add Environment Variables** in Vercel Dashboard → Settings → Environment Variables:
   ```
   VITE_SUPABASE_URL=https://cgowhtgqbmqrhuhltewr.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnb3dodGdxYm1xcmh1aGx0ZXdyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjExNDg2NTIsImV4cCI6MjA3NjcyNDY1Mn0.bhfjL3-1nIccfw2ktLs9lyf0LaGyu5-2tbaTENebrDU
   ```

4. **Deploy!**
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be available at `https://your-project.vercel.app`

## API Endpoints

After deployment, your API will be available at:
```
https://your-project.vercel.app/api/leads/salesforce
```

## Chrome Extension

Update your Chrome extension API URL to:
```
https://your-project.vercel.app
```

## Custom Domain

To use `dev.workatrip.com`:
1. Go to Vercel Dashboard → Settings → Domains
2. Add domain: `dev.workatrip.com`
3. Follow DNS instructions (add A/CNAME record)
4. Vercel will automatically provision SSL certificate

## Files Created for Vercel

- `/vercel.json` - Vercel configuration
- `/api/leads/salesforce.js` - Serverless function for Salesforce lead parsing
- `/.gitignore` - Git ignore rules

## Benefits

✅ Automatic HTTPS
✅ Global CDN
✅ Serverless functions
✅ Auto-scaling
✅ Zero configuration
✅ Free SSL certificate
