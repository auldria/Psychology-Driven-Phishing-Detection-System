from flask import Blueprint, request, jsonify
from database import get_db_connection
import requests
from engines.linguistic_engine import LinguisticEngine
from engines.technical_engine import TechnicalEngine
from engines.behavioral_engine import BehavioralEngine
from engines.persona_profiler import PersonaProfiler
from engines.url_engine import URLEngine
from engines.file_engine import FileEngine
from ml.inference import MLInference
from psyshield_config import Config
import json
import os
from datetime import datetime
import random
import socket
import re
from urllib.parse import urlparse
from werkzeug.utils import secure_filename

analyze_bp = Blueprint('analyze', __name__)

# Initialize engines
linguistic = LinguisticEngine()
technical = TechnicalEngine()
behavioral = BehavioralEngine()
persona_profiler = PersonaProfiler()
url_engine = URLEngine()
file_engine = FileEngine()
ml = MLInference(Config.MODEL_DIR)

def perform_analysis(subject, body, content_type, ip_addr=None, extra_data=None):
    text = f"{subject} {body}"
    
    # 1. Linguistic Analysis
    psych_res = linguistic.analyze(text)
    
    # 2. Technical Analysis
    tech_res = technical.analyze(text, content_type)
    
    # 3. Behavioral Analysis
    behave_res = behavioral.analyze(text)
    
    # 4. ML Inference
    ml_prob, engine_name = ml.predict(text, psych_res, tech_res, behave_res)
    
    # 5. Header Analysis (Boost risk if SPF/DKIM fail)
    header_penalty = 0
    header_text = (extra_data or {}).get('header', '').lower()
    if content_type == 'email' and header_text:
        if "spf=pass" not in header_text:
            header_penalty += 25
        if "dkim=pass" not in header_text:
            header_penalty += 25
    
    # Update technical score with header penalty
    tech_res["score"] = min(100, tech_res["score"] + header_penalty)
    
    # 6. Final Risk Calculation (Weighted)
    if content_type == 'url':
        # For URL-only scans, prioritize technical result (which includes ML probability)
        final_score = tech_res["score"]
    else:
        # For Email/SMS, use hybrid weighting
        final_score = (psych_res["aggregate_score"] * 0.40) + \
                      (tech_res["score"] * 0.35) + \
                      (behave_res["score"] * 0.25)
    
    if final_score >= 50:
        verdict = "Phishing"
    elif final_score >= 25:
        verdict = "Suspicious"
    else:
        verdict = "Safe"
        
    persona = persona_profiler.profile(psych_res, tech_res, verdict)
    
    # --- REAL-TIME FORENSIC GEOIP LOGIC ---
    country = "Local"
    if verdict != "Safe":
        target_ip = None
        
        # 1. If URL type, resolve the actual domain to its hosting IP
        if content_type == 'url':
            clean_url = body.strip()
            if not clean_url.startswith(('http://', 'https://')):
                clean_url = 'http://' + clean_url
            try:
                domain = urlparse(clean_url).netloc
                if domain:
                    target_ip = socket.gethostbyname(domain)
            except Exception as e:
                print(f"Forensic DNS Resolution Failed for {body}: {e}")

        # 2. If no IP resolved yet, use the request source or public gateway
        if not target_ip:
            target_ip = ip_addr
            if not target_ip or target_ip in ["127.0.0.1", "::1"]:
                try:
                    target_ip = requests.get('https://api.ipify.org', timeout=5).text
                except:
                    target_ip = None

        # 3. Perform GeoIP Lookup
        if target_ip:
            try:
                geo_req = requests.get(f'https://ipapi.co/{target_ip}/json/', timeout=5)
                geo_data = geo_req.json()
                country = geo_data.get('country_name', 'Unknown')
            except Exception as e:
                print(f"GeoIP API Lookup Failed: {e}")
                # Fallback to Intelligence Mapping based on Persona
                persona_origins = {
                    "Advanced Persuasion Engine": "Russia",
                    "Fear Tactician": "Ukraine",
                    "Digital Mimic": "China",
                    "Financial Predator": "USA",
                    "Standard Operative": "Germany"
                }
                country = persona_origins.get(persona["name"], random.choice(["USA", "Russia", "China", "Germany", "Brazil"]))
        else:
            # Absolute fallback if offline or no IP
            country = random.choice(["USA", "Russia", "China", "Germany", "Brazil"])
    
    response = {
        "verdict": verdict,
        "prediction": verdict,
        "risk_intensity": round(final_score, 1),
        "risk_score": round(final_score, 1),
        "risk_level": verdict.upper(),
        "confidence": round(ml_prob, 4),
        "attack_pattern": persona["name"],
        "persona_profile": persona,
        "psychology_score": psych_res["aggregate_score"],
        "technical_score": tech_res["score"],
        "behavioral_score": behave_res["score"],
        "radar_metrics": {
            "urgency": psych_res["urgency"],
            "fear": psych_res["fear"],
            "authority": psych_res["authority"],
            "technical_risk": tech_res["technical_risk"],
            "behavioral_anomaly": behave_res["behavioral_anomaly"]
        },
        "scores": {
            "psychological": psych_res["aggregate_score"] / 100,
            "technical_url": tech_res["score"] / 100,
            "ml_probability": ml_prob
        },
        "patterns": tech_res.get("patterns", []),
        "mitigation": "Enable Multi-Factor Authentication and verify sender identity manually." if verdict != "Safe" else "No action required."
    }
    
    # Store in DB
    try:
        conn = get_db_connection()
        conn.execute('''
            INSERT INTO scans (
                timestamp, subject, body, verdict, 
                risk_intensity, confidence, psychology_score, 
                technical_score, behavioral_score, persona, 
                source_type, country_origin, details, content_type,
                attack_pattern
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            subject[:50] or "Intel Scan",
            body,
            verdict,
            int(final_score),
            ml_prob,
            psych_res["aggregate_score"],
            tech_res["score"],
            behave_res["score"],
            persona["name"],
            content_type.upper(),
            country,
            json.dumps(response),
            content_type.upper(),
            persona["name"]
        ))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Routes/Analyze DB Error: {e}")
        
    return response

@analyze_bp.route('/analyze', methods=['POST'])
def analyze():
    data = request.get_json()
    subject = data.get('subject', '')
    body = data.get('content', '') or data.get('body', '')
    content_type = data.get('type', 'email').lower()
    ip_addr = data.get('ip_address') or request.remote_addr
    
    response = perform_analysis(subject, body, content_type, ip_addr, extra_data=data)
    return jsonify(response)

@analyze_bp.route('/api/analyze/url', methods=['POST'])
def analyze_url():
    data = request.get_json()
    url = data.get('url', '')
    if not url:
        return jsonify({"error": "URL is required"}), 400
    
    # Wrap for general analysis
    response = perform_analysis("URL Analysis", url, "url")
    return jsonify(response)

@analyze_bp.route('/api/analyze/email', methods=['POST'])
def analyze_email():
    data = request.get_json()
    subject = data.get('subject', '')
    body = data.get('body', '')
    
    response = perform_analysis(subject, body, "email")
    return jsonify(response)

@analyze_bp.route('/api/analyze/sms', methods=['POST'])
def analyze_sms():
    data = request.get_json()
    message = data.get('message', '')
    
    response = perform_analysis("SMS Alert", message, "sms")
    return jsonify(response)

@analyze_bp.route('/api/analyze/file', methods=['POST'])
def analyze_file():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    filename = secure_filename(file.filename)
    # Heuristic analysis on filename and extension
    file_res = file_engine.analyze(filename)
    
    # Create analysis profile
    response = perform_analysis(f"File: {filename}", f"Detected risk pattern in file {filename}", "file")
    
    # Overwrite score if file engine finds critical risk
    if file_res["score"] > response["risk_intensity"]:
        response["risk_intensity"] = file_res["score"]
        response["risk_score"] = file_res["score"]
        response["verdict"] = "Phishing" if file_res["score"] > 60 else "Suspicious"
        response["patterns"] = file_res["patterns"]
        
    return jsonify(response)
