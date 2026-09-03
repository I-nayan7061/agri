# Deploying AgroMitraX Backend on Render

This guide outlines how to deploy the FastAPI backend on **[Render](https://render.com/)** in minutes.

---

## Option 1: Automatic Blueprint Deployment (Recommended)

1. Push this repository to **GitHub** or **GitLab**.
2. Log in to your **[Render Dashboard](https://dashboard.render.com/)**.
3. Click **New +** ➔ **Blueprint**.
4. Select your repository.
5. Render will automatically read [`render.yaml`](./render.yaml) and configure:
   - **Service Type**: Web Service
   - **Environment**: Python 3.10
   - **Root Directory**: `backend`
   - **Build Command**: `pip install --upgrade pip && pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path**: `/health`
6. Click **Apply** to deploy.

---

## Option 2: Manual Web Service Setup

If you prefer to configure the Web Service manually on Render:

1. Click **New +** ➔ **Web Service**.
2. Connect your Git repository.
3. Configure the following fields:
   - **Name**: `agromitra-backend` (or your preferred name)
   - **Region**: Select closest (e.g. `Singapore` or `Oregon`)
   - **Branch**: `main` (or your default branch)
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Instance Type**: `Free`
4. Expand **Advanced** and configure:
   - **Health Check Path**: `/health`
   - **Auto-Deploy**: `Yes`
5. Click **Create Web Service**.

---

## Environment Variables (Optional)

In your Render service's **Environment** tab:

| Variable | Value | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | *(Optional)* `postgresql://...` | Render PostgreSQL database URL (defaults to SQLite if omitted) |
| `FRONTEND_URL` | `*` or `https://your-frontend-domain.com` | Allowed CORS origins |
| `PYTHON_VERSION` | `3.10.12` | Python version for Render runtime |
| `ENVIRONMENT` | `production` | Deployment environment tag |

---

## Connecting Frontend to Deployed Backend

Once Render finishes deploying, it will generate a live URL (e.g., `https://agromitra-backend.onrender.com`).

Set your frontend's environment variable:
```env
VITE_API_BASE_URL=https://agromitra-backend.onrender.com/api
```
