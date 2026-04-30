# Team Task Manager

> **Note**: This project is deployed on Railway as per the requirements. Since Jio/Airtel networks sometimes block Railway's default domains in India, please use a VPN or a different network if the live link does not open directly.

A full-stack web application for team task management with role-based access control (Admin/Member). 

## 🚀 Technology Stack
- **Frontend**: React.js (via Vite) + Vanilla CSS (Premium Glassmorphism Design)
- **Backend**: Node.js + Express.js
- **Database**: SQLite (via Prisma ORM)
- **Authentication**: JWT & bcrypt

## 🌟 Key Features
1. **Authentication**: Secure Signup and Login using JWT tokens.
2. **Role-Based Access**: `ADMIN` users can create projects and tasks. `MEMBER` users can view and update their assigned tasks.
3. **Project Management**: Create projects and assign team members.
4. **Task Tracking**: Assign tasks, view by project, and update status (`TODO`, `IN_PROGRESS`, `DONE`).
5. **Dashboard**: Unified dashboard for an overview of projects and tasks.

## 🛠️ Local Development Setup

1. **Install Dependencies**
   ```bash
   npm install
   cd frontend && npm install && cd ..
   ```

2. **Setup Database**
   ```bash
   npx prisma db push
   npx prisma generate
   ```

3. **Run the Application Locally**
   To run both backend and frontend concurrently for development:
   - Terminal 1: `npm run dev` (starts backend on port 5000)
   - Terminal 2: `cd frontend && npm run dev` (starts frontend on port 5173)

## 🌐 Railway Deployment Instructions (Mandatory)

This repository is configured as a single service, meaning Railway will automatically build the React frontend and serve it using the Express backend.

1. **Push to GitHub**
   Initialize a git repository if you haven't already:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   # Add your GitHub repository remote URL here:
   # git remote add origin https://github.com/yourusername/your-repo.git
   git push -u origin main
   ```

2. **Deploy to Railway**
   - Go to [Railway.app](https://railway.app/) and log in with GitHub.
   - Click **New Project** -> **Deploy from GitHub repo**.
   - Select the repository you just pushed.
   - Railway will automatically detect the Node.js environment, run `npm install`, then `npm run build`, and finally `npm start`.

3. **Configure Environment Variables in Railway**
   - Once deployed, go to your service's **Variables** tab on Railway.
   - Add the following variables:
     - `PORT` = `5000`
     - `JWT_SECRET` = `your_super_secret_key`

Your app will be live and functional in a few minutes! 🚀
