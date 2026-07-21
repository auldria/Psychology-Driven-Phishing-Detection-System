# PsyShield: Machine Learning-Powered Phishing Detection & Security Awareness Platform

PsyShield is a comprehensive, multi-layered cybersecurity intelligence platform designed to detect phishing vectors across email, SMS, URLs, and files, while training users to recognize psychological manipulation techniques. 

By combining **Machine Learning classifiers** with a specialized **forensic analysis pipeline** (linguistic, technical, and behavioral engines), PsyShield assigns realistic threat profiles and helps security operators visualize threat vectors globally.

---

## 🚀 Key Features

### 🔍 Multi-Vector Analysis Engine
- **Machine Learning Classification**: Incorporates a Random Forest model and TF-IDF vectorizer to identify phishing indicators in communication content.
- **Forensic Behavioral Profiling**: Profiles attacker personas (e.g., *Advanced Persuasion Engine*, *Fear Tactician*, *Digital Mimic*, *Financial Predator*) based on text and headers.
- **Linguistic Urgency Analysis**: Flags psychological manipulation techniques, including sensory urgency, false rewards, authority pressure, and fear tactics.
- **Technical Indicator Scanning**: Detects suspicious domains, insecure TLDs (`.xyz`, `.ru`, `.tk`, etc.), raw IP usage, insecure protocols, and email header anomalies (SPF/DKIM/DMARC failures).

### 🗺️ Live Forensics & GeoIP Threat Map
- Resolves domain names to IP addresses dynamically.
- Traces real-time threat origins using GeoIP services.
- Visualizes geographic distribution of incoming phishing attacks on an interactive map.

### 🎓 Interactive User Awareness Suite
- Tracks employee security scores and training completion statuses.
- Supports training modules covering Theory, Interactive exercises, Policy protocols, and Simulation war games.
- Monitors click rates and behavior profiles over time.

### 📄 Tactical Auditing & PDF Reporting
- Generates professional, executive-level security reports in PDF format.
- Visualizes overall system logs, threat trends, and risk distributions.

---

## 🛠️ Architecture & Tech Stack

PsyShield uses a decoupled, modular client-server architecture:

```mermaid
graph TD
    A[React Vite Frontend] -->|REST APIs| B[Flask ML Backend]
    B -->|Query/Commit| C[(SQLite DB)]
    B -->|ML Inference| D[Random Forest Model]
    B -->|DNS & GeoIP Lookup| E[External Forensic Services]
```

### Frontend
- **Framework**: React (Vite)
- **Styling**: Tailwind CSS
- **Interactions**: Framer Motion
- **Networking**: Axios

### Backend
- **Framework**: Python Flask
- **Machine Learning**: Scikit-Learn, Joblib, NumPy
- **Database**: SQLite3
- **PDF Generation**: FPDF2

---

## 📂 Project Structure

```
├── backend/
│   └── ml_co/
│       ├── ml/                 # Saved Scikit-Learn models & vectorizers
│       ├── routes/             # Modularized API endpoints (auth, analyze, stats, reports, etc.)
│       ├── engines/            # Linguistic, behavioral, and technical evaluation code
│       ├── database.py         # DB connection helper and seeding logic
│       ├── app.py              # Main Flask entrypoint (Port 5000)
│       └── phishnet.db         # SQLite database
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Main dashboard UI
│   │   ├── ParticleBackground  # Interactive background effect
│   │   └── index.css           # Styling
│   ├── package.json
│   └── vite.config.js          # Vite config (Port 5173)
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Python 3.8+
- Node.js 18+ & npm

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend/ml_co
   ```
2. Install Python dependencies:
   ```bash
   pip install flask flask-cors joblib numpy scipy scikit-learn requests fpdf2
   ```
3. Initialize the database and start the server:
   ```bash
   python app.py
   ```
   *The backend will run on `http://127.0.0.1:5000`.*

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../../frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173`.*

---

## 🔑 Demo Access Credentials

To explore the dashboard, log in with the following default accounts:

| Role | Username | Password |
| :--- | :--- | :--- |
| **System Administrator** | `admin@phishintel.io` | `admin123` |
| **Threat Analyst** | `op@phishintel.io` | `operator123` |

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for details.
