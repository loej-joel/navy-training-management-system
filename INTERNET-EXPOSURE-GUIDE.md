# Expose Navy Training System to the Internet

This guide shows you how to make your application accessible from anywhere on the internet.

## ⚠️ Important Notes

1. **These are for TESTING/DEMO only** - Not for production use
2. **Free tier limitations** apply to all options
3. **Security**: Your application will be publicly accessible
4. **Update API URL**: After exposing, you need to update the frontend to use the backend's public URL

---

## Option 1: Cloudflare Tunnel (Recommended)

**Best for:** Stable connections, better performance, free forever

### Steps:
1. Run the script:
   ```powershell
   .\expose-with-cloudflare.ps1
   ```

2. Two windows will open with URLs like:
   - Frontend: `https://xxxx-xxxx-xxxx.trycloudflare.com`
   - Backend: `https://yyyy-yyyy-yyyy.trycloudflare.com`

3. Update the frontend API URL (see below)

---

## Option 2: ngrok (Popular)

**Best for:** Quick demos, good documentation

### Steps:
1. Sign up at https://ngrok.com (free)
2. Install ngrok
3. Get your auth token from https://dashboard.ngrok.com/get-started/your-authtoken
4. Run:
   ```powershell
   ngrok config add-authtoken YOUR_AUTH_TOKEN
   ```
5. Run the script:
   ```powershell
   .\expose-with-ngrok.ps1
   ```

6. Two windows will open with URLs like:
   - Frontend: `https://xxxx-xx-xx-xx-xx.ngrok-free.app`
   - Backend: `https://yyyy-yy-yy-yy-yy.ngrok-free.app`

7. Update the frontend API URL (see below)

---

## Option 3: Localtunnel (Simplest)

**Best for:** No registration needed, quick testing

### Steps:
1. Run the script:
   ```powershell
   .\expose-with-localtunnel.ps1
   ```

2. Two windows will open with URLs like:
   - Frontend: `https://navy-frontend-xxxx.loca.lt`
   - Backend: `https://navy-backend-xxxx.loca.lt`

3. Update the frontend API URL (see below)

**Note:** Localtunnel shows a warning page on first visit - click "Continue"

---

## Update Frontend to Use Public Backend URL

After exposing your backend, you need to update the frontend to use the public backend URL:

### Method 1: Environment Variable
Create `.env` file in `frontend/` folder:
```env
VITE_API_BASE_URL=https://your-backend-url.ngrok-free.app/api/v1
```

Then update `frontend/src/utils/constants.js`:
```javascript
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
```

### Method 2: Direct Update (Quick)
Edit `frontend/src/utils/constants.js`:
```javascript
export const API_BASE_URL = 'https://your-backend-url.ngrok-free.app/api/v1';
```

**Important:** Replace `your-backend-url.ngrok-free.app` with your actual backend URL!

---

## Comparison

| Feature | Cloudflare | ngrok | Localtunnel |
|---------|-----------|-------|-------------|
| Registration | No | Yes | No |
| Speed | Fast | Fast | Moderate |
| Uptime | Excellent | Good | Fair |
| Free Forever | Yes | Yes (limited) | Yes |
| Custom Domain | Yes (paid) | Yes (paid) | No |
| Connection Limit | Unlimited | 40/min | Unlimited |

---

## Troubleshooting

### "Tunnel stopped working"
- **Localtunnel**: Can be unstable, restart the script
- **ngrok**: Free tier has 40 connections/min limit
- **Cloudflare**: Most stable, rarely fails

### "Can't access from phone"
1. Make sure both servers (frontend & backend) are running
2. Check if the tunnel URLs are still active
3. Try accessing with https:// (not http://)

### "Frontend can't connect to backend"
- Make sure you updated the API URL in the frontend
- Check CORS is set to `*` in backend `.env` (already done)
- Restart the frontend dev server after changing API URL

---

## Production Deployment (For Real Use)

For actual production use, consider:
1. **Vercel** (Frontend) - Free tier available
2. **Railway/Render** (Backend + Database) - Free tier available
3. **Digital Ocean/AWS** - Full control, paid

Would you like help deploying to production?
