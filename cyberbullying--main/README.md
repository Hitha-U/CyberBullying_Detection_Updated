# Cyberbullying & Hate Speech Detection Platform 🛡️

A full-stack, AI-powered web platform designed to analyze text inputs in real-time and classify them into three categories: **Normal**, **Cyberbullying**, or **Hate Speech**.

Built with **React.js + Vite**, **Tailwind CSS**, **Node.js + Express**, **MongoDB**, and a **Python Scikit-learn** Machine Learning model (TF-IDF Vectorizer + Logistic Regression).

---

## 🌟 Key Features

- 🔒 **User Authentication**: JWT-based login & registration with encrypted passwords (`bcryptjs`).
- ⚡ **Real-Time Classification**: Instant text analysis returning primary category labels and exact probability scores.
- 📊 **Dashboard & Metrics**: Visual breakdown of total scans, flag rates, category charts, and recent activity logs.
- 📜 **Prediction History Log**: View, filter by category (`Normal`, `Cyberbullying`, `Hate Speech`), search, or clear logged scans.
- 🌗 **Dark / Light Mode**: Seamless dark and light theme toggle with local storage persistence.
- 📱 **Responsive Design**: Fully optimized for mobile, tablet, and desktop viewports.
- 🛠️ **Robust Architecture**: Graceful fallback capabilities ensuring the application operates seamlessly even if local MongoDB or Python dependencies are missing.

---

## 📁 Directory Structure

```
Cyberbullying-HateSpeech-Detection/
│
├── client/                     # React.js + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/         # Navbar, Footer, ProtectedRoute, ThemeToggle, AlertMessage
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── pages/              # Landing, Login, Register, Dashboard, Detect, History, Profile, About, Contact
│   │   ├── services/           # api.js (Axios instance with JWT interceptor)
│   │   ├── App.jsx             # React Router setup
│   │   ├── main.jsx
│   │   └── index.css           # Tailwind CSS directives & custom styles
│   ├── public/
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── server/                     # Node.js + Express REST API Server
│   ├── config/                 # db.js (MongoDB connection)
│   ├── controllers/            # authController, predictController, historyController
│   ├── middleware/             # authMiddleware (JWT protect), errorMiddleware
│   ├── models/                 # User.js, History.js
│   ├── routes/                 # authRoutes, predictRoutes, historyRoutes
│   ├── utils/                  # pythonPredictor.js (Subprocess runner & heuristic fallback)
│   ├── server.js               # Express application entry point
│   ├── .env                    # Environment variables
│   └── package.json
│
├── model/                      # Machine Learning Training & Inference
│   ├── train_model.py          # TF-IDF + Logistic Regression training script
│   ├── predict.py              # CLI/JSON inference script for Node subprocess execution
│   ├── model.pkl               # Trained Logistic Regression classifier
│   └── vectorizer.pkl          # Trained TF-IDF Vectorizer
│
├── dataset/                    # Dataset storage
│   └── cyberbullying_dataset.csv # Labeled training dataset (0: Normal, 1: Cyberbullying, 2: Hate Speech)
│
├── README.md                   # Documentation
└── package.json                # Root orchestration package
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites

- **Node.js**: v18+ 
- **Python**: v3.8+ (with `scikit-learn`, `pandas`, `joblib`)
- **MongoDB**: Optional (If MongoDB isn't running locally, the server automatically uses in-memory storage fallback).

---

### 2. Setup & Installation

#### Step A: Install Python Dependencies & Train Model

```bash
# Install scikit-learn & pandas
python3 -m pip install scikit-learn pandas joblib

# Train the model to generate model.pkl & vectorizer.pkl
python3 model/train_model.py
```

#### Step B: Install Server & Client Dependencies

```bash
# Install Node server dependencies
cd server
npm install

# Install React client dependencies
cd ../client
npm install
```

---

### 3. Running the Application

#### Start Node.js API Server (Port 5001)

```bash
cd server
npm run dev
# Server will run at http://localhost:5001
```

#### Start React Client Development Server (Port 3000)

```bash
cd client
npm run dev
# Client will run at http://localhost:3000
```

Open your browser and navigate to **`http://localhost:3000`**.

---

## 📡 REST API Documentation

### Auth Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user account | No |
| `POST` | `/api/auth/login` | Authenticate user & get JWT token | No |
| `GET` | `/api/auth/profile` | Get current user details | Yes (Bearer Token) |
| `PUT` | `/api/auth/profile` | Update profile or password | Yes (Bearer Token) |

### Detection & History Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/predict` | Classify input text string | Optional (Saves to history if logged in) |
| `GET` | `/api/history` | Retrieve user prediction history | Yes (Bearer Token) |
| `GET` | `/api/history/stats` | Fetch dashboard metric summary | Yes (Bearer Token) |
| `DELETE` | `/api/history/:id` | Delete specific prediction item | Yes (Bearer Token) |
| `DELETE` | `/api/history` | Clear all history logs | Yes (Bearer Token) |

---

## 🏷️ Dataset Labels

- **0 = Normal Speech**: Friendly, constructive, or neutral everyday content.
- **1 = Cyberbullying**: Insults, threats, personal attacks, and targeted harassment.
- **2 = Hate Speech**: Abusive, discriminatory, or derogatory statements targeting protected groups.

---

## 🧪 Testing Python Predictor directly via CLI

You can test model predictions from your terminal anytime:

```bash
python3 model/predict.py "You are doing a fantastic job!"
# Output: {"text": "...", "label": "Normal", "label_code": 0, "confidence": 0.95, ...}

python3 model/predict.py "Go kill yourself loser"
# Output: {"text": "...", "label": "Cyberbullying", "label_code": 1, "confidence": 0.91, ...}
```
