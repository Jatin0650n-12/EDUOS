# EduOS — AI Personal Education Operating System

> An AI-powered personalized learning platform that helps students assess their skills, identify career gaps, and follow a structured learning roadmap tailored to their goals.

## 🌐 Live Demo

- **Frontend (React + Vite):** https://eduos-frontend.onrender.com
- **Backend API (Node.js + Express):** https://backend-eduos.onrender.com
- **ML Service (Python + Flask):** https://eduos-ml.onrender.com

> *Note: Hosted on Render free tier — the first API request after idle time may take ~30 seconds to wake up.*

---

## 🚀 Features

- 📄 **Resume-Based Skill Extraction** — Upload PDF/DOCX resume and auto-extract technical skills
- 🤖 **AI Skill Recommendations** — Semantic skill suggestions using sentence-transformers + cosine similarity
- 🎯 **Career Role Prediction** — Predicts best-fit job role using Random Forest classifier
- 📝 **Role-Specific Quiz** — 10-question assessment with accuracy and response time tracking
- 🗺️ **AI Learning Roadmap** — 8-week personalized roadmap generated via Groq LLaMA 3.1
- 📊 **Skill Gap Analysis** — Compares your skills against target role requirements
- 📈 **Career Growth Forecasting** — Estimates readiness score and months to job-ready
- 💬 **AI Learning Copilot** — Real-time conversational AI tutor powered by Groq
- 🔐 **JWT Authentication** — Secure login with auto session expiry

---

## 🏗️ Project Structure

```
EDUOS/
├── EduOS-React/            # React 18 + Vite Frontend
├── backend_eduos_copy/     # Node.js + Express Backend
├── ML_EDUOS_COP/           # Python Flask ML Service
└── Start-EduOS.command     # One-click local launcher (macOS)
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router, CSS Modules |
| Backend | Node.js, Express.js, JWT, Bcrypt.js, Multer |
| Database | MongoDB Atlas, GridFS |
| ML Service | Python, Flask, Sentence-Transformers, Scikit-learn, NumPy, Pandas |
| AI | Groq API (LLaMA 3.1 8B) |

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v18+
- Python 3.12+
- MongoDB Atlas account
- Groq API key

---

### 1. Clone the repository

```bash
git clone https://github.com/Jatin0650n-12/EDUOS.git
cd EDUOS
```

---

### 2. Backend Setup (Node.js)

```bash
cd backend_eduos_copy
npm install
```

Create a `.env` file:

```env
PORT=5010
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET_KEY=your_jwt_secret_key
GROQ_API_KEY=your_groq_api_key
```

Start the server:

```bash
node login-local.js
```

*(For the Render/legacy server entrypoint, run `node app.js`.)*

Backend runs on **http://127.0.0.1:5010**

---

### 3. ML Service Setup (Python)

```bash
cd ML_EDUOS_COP
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

The API loads career_pipeline.joblib (TF-IDF and Random Forest), the MiniLM FAISS index and labels, and the forecast model and encoder. The bundled models use scikit-learn 1.6.1. Run `python create_dataset.py` followed by `python train_model.py` to reproduce the classifier locally. The original 39-row skills_career_dataset.csv remains available for comparison.

The classifier covers 54 roles. Each role has 80 synthetic training profiles and 20 synthetic test profiles in career_profiles.csv. Profiles combine subsets of catalog skills with one to three extra skills. Each role's core combinations are kept in one split and complete profiles are deduplicated globally. See career_evaluation.json for per-role metrics. Both splits derive from the same catalog, so scores measure synthetic role matching only. The percentages shown in the app are model estimates. Catalog matching handles inputs without a supported prediction. FAISS uses stored vectors for recognized skills and ranks missing role skills by similarity, with importance as a fallback. The forecast uses synthetic training data and the mean role code for unrecognized roles. Months are a coverage-capped heuristic.

Start the ML service:

```bash
flask --app app run --host 127.0.0.1 --port 5012
```

ML service runs on **http://127.0.0.1:5012**

---

### 4. Frontend Setup (React + Vite)

```bash
cd EduOS-React
npm install
npm run dev
```

Frontend runs on **http://127.0.0.1:4200**

---

## 🖥️ Running the Full Application

On macOS, once `backend_eduos_copy/.env` and `ML_EDUOS_COP/.venv` are set up, you can run all three services together with:

```bash
./Start-EduOS.command
```

Or open **three terminals** and run each service manually:

| Terminal | Command | Port |
|---|---|---|
| 1 — ML Service | `cd ML_EDUOS_COP && .venv/bin/python -m flask --app app run --host 127.0.0.1 --port 5012` | 5012 |
| 2 — Backend | `cd backend_eduos_copy && node login-local.js` | 5010 |
| 3 — Frontend | `cd EduOS-React && npm run dev` | 4200 |

Then open **http://127.0.0.1:4200** in your browser.

---

## 📡 API Endpoints

### Node.js Backend (Port 5010)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/session` | Check authenticated session |
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT token |
| POST | `/api/private/files/upload` | Upload resume file (authenticated) |
| GET | `/api/private/files/getfiles` | List user's uploaded files (authenticated) |
| GET | `/api/private/extract/:id` | Extract skills from resume (authenticated) |
| GET | `/quiz/:role` | Fetch quiz questions by role |
| POST | `/quiz/submit` | Submit quiz answers |
| POST | `/roadmap/generate` | Generate AI learning roadmap |
| POST | `/copilot/ask` | Ask AI learning copilot (authenticated) |

### Python ML Service (Port 5012)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/recommend-skills` | Semantic skill recommendations |
| POST | `/predict-career` | Predict career role from skills |
| POST | `/api/skills/gap` | Skill gap analysis |
| POST | `/forecast-growth` | Career growth forecasting |
| POST | `/recommend` | Collaborative filtering resources |

---

## 👤 Author

**Jatin Kumar**
Roll No: 23001003051
B.Tech Computer Engineering — 6th Semester
J.C. Bose University of Science & Technology, YMCA, Faridabad

**Supervisor:** Dr. Parul Gupta

---

## 📄 License

This project is developed as a Capstone Project for academic purposes at J.C. Bose University of Science & Technology, YMCA, Faridabad — Jan to June 2026.