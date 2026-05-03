# 60 Miles / Week — Running Plan

A 16-week aggressive running ramp-up plan tracker built with React + Vite.

## Local Development

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Deploy to Vercel (one-time setup)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/running-plan.git
git push -u origin main
```

### 2. Connect to Vercel

1. Go to https://vercel.com and click **Sign Up**
2. Choose **Continue with GitHub** — authorize Vercel
3. Click **Add New Project**
4. Find and import your `running-plan` repo
5. Leave all settings as default (Vercel auto-detects Vite)
6. Click **Deploy**

That's it — you'll get a live URL like `https://running-plan-xyz.vercel.app`

### 3. Future updates

Every `git push` to `main` auto-deploys. No extra steps needed.

```bash
# After making changes:
git add .
git commit -m "Update plan"
git push
```
