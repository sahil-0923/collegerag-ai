# 🚀 Deployment Guide: CollegeRAG_AI

This guide provides step-by-step instructions to deploy **CollegeRAG_AI** to production:
- **Backend API:** [Render](https://render.com) (Free Web Service)
- **Frontend App:** [Vercel](https://vercel.com) (Free Next.js Hosting)
- **Database:** [MongoDB Atlas](https://cloud.mongodb.com) (Already Configured)

---

## 📋 Step 1: Push Code to GitHub

Open PowerShell in your project folder:

```powershell
# 1. Navigate to project root
cd "c:\Users\Sahil\OneDrive\Desktop\Project Folder"

# 2. Initialize git repository
git init

# 3. Add all files (secrets are protected by .gitignore)
git add .

# 4. Create initial commit
git commit -m "feat: complete full-stack CollegeRAG_AI with theme switcher and MongoDB Atlas"

# 5. Rename branch to main
git branch -M main

# 6. Create a new empty repository on github.com (e.g. "collegerag-ai")
# Then connect your remote (replace with your actual github repository URL):
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git

# 7. Push code to GitHub
git push -u origin main
```

---

## 🌐 Step 2: Deploy Backend to Render

1. Go to **[dashboard.render.com](https://dashboard.render.com)** and sign in with your GitHub account.
2. Click **New +** → select **Web Service**.
3. Select **Build and deploy from a Git repository** → connect your GitHub repository.
4. Configure the service settings:

| Setting Field | Value to Enter |
|---|---|
| **Name** | `collegerag-backend` (or your choice) |
| **Region** | Singapore / Frankfurt / Oregon (closest to you) |
| **Branch** | `main` |
| **Root Directory** | `server` ⚠️ *(Important: type `server` here)* |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | `Free` |

5. Scroll down to **Environment Variables** and add the following keys:

| Environment Variable Key | Value | Notes |
|---|---|---|
| `NODE_ENV` | `production` | Production mode |
| `PORT` | `5000` | Render automatically binds ports |
| `MONGODB_URI` | `mongodb+srv://tirumalasettysahil96_db_user:2EyjSKyPCbn1oAf3@agenticai.ffdu3hr.mongodb.net/collegerag_ai?appName=AgenticAI` | Your MongoDB Atlas connection |
| `JWT_SECRET` | `collegerag_jwt_secret_secure_key_2026_x89a` | Strong secret for auth tokens |
| `GEMINI_API_KEY` | `AIzaSyDtLUOwHyEZTabB_LXnj6VQJIw_Gfny7-Q` | Google Gemini API key |
| `GEMINI_MODEL` | `gemini-2.0-flash` | Gemini model |
| `CLIENT_URL` | `http://localhost:3000` *(we will update this with Vercel URL in Step 4)* | Allowed CORS origin |
| `CHROMA_URL` | `http://localhost:8000` | Defaults to persistent local vector store |
| `EMBEDDING_PROVIDER` | `auto` | Auto-detects Gemini embeddings |
| `CHUNK_SIZE` | `800` | Target chunk size |
| `CHUNK_OVERLAP` | `150` | Chunk overlap |
| `TOP_K` | `5` | Retrieved context chunks |
| `RELEVANCE_THRESHOLD` | `0.35` | Grounding threshold |

6. Click **Create Web Service**.
7. Wait ~2 minutes for the build to finish. Once live, Render will give you a public URL (e.g. `https://collegerag-backend.onrender.com`).
   - Copy this URL! Test it by opening `https://<YOUR_RENDER_URL>/api/health` in your browser. You should see `{"status":"OK"}`.

---

## ⚡ Step 3: Deploy Frontend to Vercel

1. Go to **[vercel.com](https://vercel.com)** and sign in with GitHub.
2. Click **Add New...** → **Project**.
3. Import your GitHub repository.
4. In the **Configure Project** screen:
   - **Framework Preset:** `Next.js` (automatically detected)
   - **Root Directory:** Click **Edit** → select `client` ⚠️ *(Important: choose `client` folder)*
5. Open the **Environment Variables** section and add:

| Key | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://<YOUR_RENDER_BACKEND_URL>/api` *(e.g. `https://collegerag-backend.onrender.com/api`)* |

6. Click **Deploy**.
7. In ~60 seconds, Vercel will complete the build and give you a live frontend URL (e.g. `https://collegerag-ai.vercel.app`).

---

## 🔄 Step 4: Link Frontend & Backend CORS (Final Step)

Now that both are deployed:

1. Copy your live Vercel frontend URL (e.g. `https://collegerag-ai.vercel.app`).
2. Go back to **Render Dashboard** → click your `collegerag-backend` service → click **Environment**.
3. Edit the `CLIENT_URL` variable:
   - Change from `http://localhost:3000` to your live Vercel URL: `https://collegerag-ai.vercel.app`
4. Click **Save Changes** (Render will automatically re-deploy in 30 seconds).

---

## 🧪 Step 5: Verification & Testing

Open your live Vercel URL:
1. **Landing Page:** Check that the hero page, features, and topics load cleanly.
2. **Theme Switcher:** Click the ☀️ / 🌙 button in the top navbar to toggle light and dark modes.
3. **Sign In:**
   - **Admin:** `admin@college.edu` | `Admin@123456`
   - **Student:** `student@college.edu` | `Student@123456`
4. **Chatbot:** Ask: *"What is the admission criteria for Computer Science?"* to test live Gemini RAG generation and grounding citations!
5. **Document Ingestion:** In the Admin portal (`/documents`), try uploading a new college notice or PDF to test vector indexing in production.

---

## 🛠️ Summary of URLs to Keep Handy

- **Live Frontend (Vercel):** `https://<your-project>.vercel.app`
- **Live Backend API (Render):** `https://<your-backend>.onrender.com/api`
- **Health Check:** `https://<your-backend>.onrender.com/api/health`
- **Database (MongoDB Atlas):** `cloud.mongodb.com`
