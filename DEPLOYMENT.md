# 🚀 Deployment Guide for PromptCraft AI

This guide will help you deploy your full-stack application to production.
We will use **Render** for the Backend and **Vercel** for the Frontend.

---

## 🏗️ Prerequisites

1.  **GitHub Account**: Your code must be pushed to a GitHub repository.
2.  **MongoDB Atlas URI**: You already have this (`mongodb+srv://...`).
3.  **API Keys**: You need your keys for Groq, Gemini, and Hugging Face.

---

## 1️⃣ Backend Deployment (Render)

1.  Log in to [Render dashboard](https://dashboard.render.com/).
2.  Click **New +** -> **Web Service**.
3.  Connect your **GitHub repository**.
4.  Configure the settings:
    *   **Name**: `promptcraft-api` (or similar)
    *   **Root Directory**: `.` (leave empty or dot)
    *   **Runtime**: **Node**
    *   **Build Command**: `npm install`
    *   **Start Command**: `npm start`
5.  **Environment Variables** (Click "Advanced" -> "Add Environment Variable"):
    *   `NODE_ENV` = `production`
    *   `MONGODB_URI` = *(Paste your connection string)*
    *   `JWT_SECRET` = *(Create a strong random string)*
    *   `GROQ_API_KEY` = *(Your Groq Key)*
    *   `GEMINI_API_KEY` = *(Your Gemini Key)*
    *   `HUGGINGFACE_API_KEY` = *(Your Hugging Face Key)*
    *   `FRONTEND_URL` = https://your-frontend-project.vercel.app *(Add this AFTER deploying frontend, for now allow all or skip)*
6.  Click **Create Web Service**.
7.  **Copy the Backend URL** (e.g., `https://promptcraft-api.onrender.com`).

---

## 2️⃣ Frontend Deployment (Vercel)

1.  Log in to [Vercel](https://vercel.com).
2.  Click **Add New...** -> **Project**.
3.  Import the same **GitHub repository**.
4.  Configure the settings:
    *   **Framework Preset**: **Vite**
    *   **Root Directory**: Click "Edit" and select `client`.
5.  **Environment Variables**:
    *   `VITE_API_URL` = *(Paste your Render Backend URL from Step 1, e.g., `https://promptcraft-api.onrender.com`)*
        *   **Important**: Do NOT add a trailing slash `/`.
6.  Click **Deploy**.
7.  **Copy the Frontend URL** (e.g., `https://promptcraft-ai.vercel.app`).

---

## 3️⃣ Final Configuration

1.  Go back to **Render** (Backend).
2.  Update the `FRONTEND_URL` environment variable to your actual Vercel URL (e.g., `https://promptcraft-ai.vercel.app`).
3.  This ensures CORS allows only your frontend to access the API.

---

## ✅ Verification Checklist

- [ ] **Signup**: Create a new account on the deployed frontend.
- [ ] **Auto-Login**: Verify you are logged in immediately.
- [ ] **Generate**: Create a prompt. It should appear in history.
- [ ] **Refresh**: Refresh the page. You should stay logged in.
- [ ] **Isolation**: Open Incognito window, create a 2nd user. History should be empty.

Enjoy your production app! 🚀
