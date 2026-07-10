# DeepShield – AI-Powered Deepfake Detection System

DeepShield is a production-ready, full-stack cybersecurity application designed to detect whether uploaded images or videos are authentic or AI-generated deepfakes. It leverages PyTorch-based neural networks (XceptionNet/EfficientNet), Grad-CAM heatmaps for explainability, and a modern glassmorphic React dashboard for operator analysis.

---

## Features

- **Futuristic UI Layout**: Built with React 19, TypeScript, Tailwind CSS, Framer Motion, and custom SVG donut charts.
- **Drag-and-Drop Uploader**: Supported types include JPG, PNG (up to 10MB) and MP4, AVI, MOV (up to 50MB) with dynamic console log streams.
- **Inference with Grad-CAM**: Pinpoints focus hotspots where face alterations are detected.
- **Admin Dashboard**: Statistics aggregation, registered operator management, and recent upload activity feeds.
- **REST API & DB**: Python FastAPI, SQL Database (PostgreSQL), Redis caching, JWT token auth, and stateless route guards.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Axios, React Query, Lucide icons, Framer Motion.
- **Backend**: FastAPI (Python 3.11), SQLAlchemy, PostgreSQL, Redis, python-jose, passlib.
- **AI Pipeline**: PyTorch, OpenCV (headless), NumPy, Pillow.
- **DevOps**: Docker, Docker Compose, Nginx.

---

## Quick Start (Docker)

To build and launch the application services:

```bash
# Navigate to the deepshield root directory
cd data/deepshield

# Start all containers in the background
docker compose up -d --build
```

### Access Ports
- **Frontend Dashboard**: [http://localhost:8081](http://localhost:8081)
- **FastAPI OpenAPI Swagger**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Postgres Database**: Localhost port `5433` (internal mapping `5432` to avoid system port conflict)
- **Redis Cache**: Localhost port `6380` (internal mapping `6379`)
- **First user registered**: Registered via [http://localhost:8081/register](http://localhost:8081/register) automatically receives Admin role. All subsequent registrations are provisioned with the standard **User** role.

---

## API Endpoints Reference

### Authentication
- `POST /api/v1/auth/register` - Create new operator account
- `POST /api/v1/auth/login` - Authenticate credentials and get access/refresh JWT tokens
- `POST /api/v1/auth/refresh` - Swap refresh token for fresh access token
- `POST /api/v1/auth/logout` - Invalidate session

### Predictions
- `POST /api/v1/predict/image` - Analyze image file (JPG, PNG) and return Grad-CAM filename
- `POST /api/v1/predict/video` - Analyze video file (MP4, AVI, MOV) and return Grad-CAM summary
- `GET /api/v1/predict` - Retrieve prediction history (paginated with search & type filters)
- `GET /api/v1/predict/{id}` - Fetch single analysis report details
- `DELETE /api/v1/predict/{id}` - Remove prediction log and visual assets

### Profile Settings
- `GET /api/v1/users/profile` - Fetch current operator details
- `PUT /api/v1/users/profile` - Modify operator name, email, or passcode

### Admin Controls
- `GET /api/v1/admin/stats` - Fetch overall user, analysis counts, averages, and ratio splits
- `GET /api/v1/admin/users` - Fetch list of registered operators
- `DELETE /api/v1/admin/users/{id}` - Terminate an operator terminal
