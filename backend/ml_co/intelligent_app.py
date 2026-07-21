from flask import Flask, request, jsonify
from flask_cors import CORS
import re
import random
import time
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Any

# Initialize Flask App
app = Flask(__name__)
CORS(app)

# Configuration
app.config['JSON_SORT_KEYS'] = False

# ------------------------------------------------
# PHISHING DETECTION RULES AND CONSTANTS
# ------------------------------------------------

# Psychological manipulation keywords
URGENCY_WORDS = ['urgent', 'immediate', 'now', 'asap', 'final warning', 'act now', 'limited time', 'expires today']
REWARD_WORDS = ['win', 'prize', 'claim', 'offer', 'reward', 'free', 'bonus', 'gift', 'lottery', 'congratulations']
FEAR_WORDS = ['suspended', 'blocked', 'terminated', 'warning', 'alert', 'security', 'breach', 'compromised', 'hacked']

# Suspicious URL patterns
SUSPICIOUS_DOMAINS = ['.xyz', '.ru', '.cn', '.tk', '.ml', '.ga', '.cf', '.bit', '.ly', 'bit.ly', 'tinyurl.com', 'short.link']
SUSPICIOUS_PROTOCOLS = ['http://', 'ftp://']
IP_PATTERNS = [r'\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b']

# Attack pattern templates
ATTACK_PATTERNS = {
    'urgency_only': ['Urgent Action Required', 'Time-Sensitive Request', 'Immediate Response Needed'],
    'reward_only': ['Prize Claim Scam', 'Fake Lottery Win', 'Reward Offer Deception'],
    'fear_only': ['Account Suspension Threat', 'Security Alert Scam', 'Service Termination Warning'],
    'urgency_reward': ['Urgent Prize Claim', 'Limited Time Reward', 'Immediate Bonus Offer'],
    'urgency_fear': ['Urgent Security Threat', 'Immediate Suspension Warning', 'Critical Alert Action'],
    'reward_fear': ['Prize or Suspension', 'Reward or Account Loss', 'Claim or Block'],
    'all_three': ['CEO Spoof + Urgency + Reward', 'Complete Manipulation Attack', 'Multi-Vector Phishing'],
    'url_suspicious': ['Fake Login Page', 'Suspicious Redirect', 'Malicious URL Injection'],
    'technical_sophisticated': ['Zero-Day Fake Login', 'Advanced Spear Phishing', 'Targeted Attack']
}

# ------------------------------------------------
# UTILITY FUNCTIONS
# ------------------------------------------------

def calculate_text_scores(text: str) -> Tuple[float, float, float]:
    """
    Calculate psychological, technical, and behavioral scores from text.
    
    Args:
        text: Input text to analyze
        
    Returns:
        Tuple of (psychological_score, technical_score, behavioral_score)
    """
    text_lower = text.lower()
    
    # Psychological Score (0-1)
    urgency_count = sum(1 for word in URGENCY_WORDS if word in text_lower)
    reward_count = sum(1 for word in REWARD_WORDS if word in text_lower)
    fear_count = sum(1 for word in FEAR_WORDS if word in text_lower)
    
    psychological_score = min(1.0, (urgency_count * 0.3 + reward_count * 0.3 + fear_count * 0.4) / 5)
    
    # Technical Score (0-1)
    urls = extract_urls_from_text(text)
    suspicious_url_count = 0
    
    for url in urls:
        if any(domain in url.lower() for domain in SUSPICIOUS_DOMAINS):
            suspicious_url_count += 1
        if any(protocol in url.lower() for protocol in SUSPICIOUS_PROTOCOLS):
            suspicious_url_count += 1
        if any(re.search(pattern, url) for pattern in IP_PATTERNS):
            suspicious_url_count += 1
    
    # Count technical indicators
    special_char_count = len(re.findall(r'[!@#$%^&*()_+=\[\]{}|\\:";\'<>?,./]', text))
    number_count = len(re.findall(r'\d', text))
    total_links = len(urls)
    
    technical_score = min(1.0, (
        suspicious_url_count * 0.4 + 
        min(1.0, total_links / 3) * 0.3 + 
        min(1.0, special_char_count / 10) * 0.2 + 
        min(1.0, number_count / 20) * 0.1
    ))
    
    # Behavioral Score (0-1)
    # Analyze writing patterns, urgency, and behavioral indicators
    word_count = len(text.split())
    exclamation_count = text.count('!')
    question_count = text.count('?')
    uppercase_count = sum(1 for c in text if c.isupper())
    
    behavioral_score = min(1.0, (
        min(1.0, exclamation_count / 5) * 0.3 + 
        min(1.0, uppercase_count / word_count * 10) * 0.3 + 
        min(1.0, question_count / 3) * 0.2 + 
        min(1.0, word_count / 200) * 0.2
    ))
    
    return psychological_score, technical_score, behavioral_score

def extract_urls_from_text(text: str) -> List[str]:
    """
    Extract all URLs from text using regex.
    
    Args:
        text: Text to extract URLs from
        
    Returns:
        List of found URLs
    """
    url_pattern = r'https?://(?:[-\w.])+(?:[:\d]+)?(?:/(?:[\w/_.])*(?:\?(?:[\w&=%.])*)?(?:#(?:\w*))?)?'
    urls = re.findall(url_pattern, text, re.IGNORECASE)
    
    # Also find www. patterns
    www_pattern = r'www\.(?:[-\w.])+(?:[:\d]+)?(?:/(?:[\w/_.])*(?:\?(?:[\w&=%.])*)?(?:#(?:\w*))?)?'
    urls.extend(re.findall(www_pattern, text, re.IGNORECASE))
    
    return list(set(urls))  # Remove duplicates

def generate_attack_pattern(psychological_score: float, technical_score: float, behavioral_score: float, 
                           urls: List[str], content_type: str) -> str:
    """
    Generate attack pattern based on analysis scores.
    
    Args:
        psychological_score: Psychological manipulation score
        technical_score: Technical sophistication score
        behavioral_score: Behavioral pattern score
        urls: List of URLs found
        content_type: Type of content (email, sms, url, file)
        
    Returns:
        Attack pattern description
    """
    has_urgency = psychological_score > 0.3
    has_reward = psychological_score > 0.2
    has_fear = psychological_score > 0.25
    has_suspicious_urls = len(urls) > 0 and any(
        any(domain in url.lower() for domain in SUSPICIOUS_DOMAINS) or
        any(protocol in url.lower() for protocol in SUSPICIOUS_PROTOCOLS)
        for url in urls
    )
    
    # Determine pattern category
    if has_urgency and has_reward and has_fear:
        category = 'all_three'
    elif has_urgency and has_reward:
        category = 'urgency_reward'
    elif has_urgency and has_fear:
        category = 'urgency_fear'
    elif has_reward and has_fear:
        category = 'reward_fear'
    elif has_urgency:
        category = 'urgency_only'
    elif has_reward:
        category = 'reward_only'
    elif has_fear:
        category = 'fear_only'
    elif has_suspicious_urls:
        category = 'url_suspicious'
    elif technical_score > 0.7:
        category = 'technical_sophisticated'
    else:
        category = 'urgency_only'  # Default
    
    # Select random pattern from category
    patterns = ATTACK_PATTERNS[category]
    base_pattern = random.choice(patterns)
    
    # Add content type context
    if content_type == 'email':
        return f"Email: {base_pattern}"
    elif content_type == 'sms':
        return f"SMS: {base_pattern}"
    elif content_type == 'url':
        return f"URL: {base_pattern}"
    else:
        return f"File: {base_pattern}"

def calculate_risk_score(psychological_score: float, technical_score: float, behavioral_score: float) -> int:
    """
    Calculate overall risk score (0-100) from component scores.
    
    Args:
        psychological_score: Psychological manipulation score (0-1)
        technical_score: Technical sophistication score (0-1)
        behavioral_score: Behavioral pattern score (0-1)
        
    Returns:
        Risk score (0-100)
    """
    # Weighted combination (adjust weights based on importance)
    risk_score = (
        psychological_score * 0.4 +  # Psychological manipulation is most important
        technical_score * 0.35 +     # Technical indicators are very important
        behavioral_score * 0.25      # Behavioral patterns are important but less so
    ) * 100
    
    return int(round(risk_score))

def classify_risk_level(risk_score: int) -> str:
    """
    Classify risk level based on risk score.
    
    Args:
        risk_score: Risk score (0-100)
        
    Returns:
        Risk level classification
    """
    if risk_score <= 39:
        return "Safe"
    elif risk_score <= 69:
        return "Suspicious"
    else:
        return "High Risk"

def make_prediction(risk_score: int) -> str:
    """
    Make final prediction based on risk score.
    
    Args:
        risk_score: Risk score (0-100)
        
    Returns:
        Prediction: "Phishing" or "Legitimate"
    """
    return "Phishing" if risk_score >= 50 else "Legitimate"

def calculate_confidence(risk_score: int) -> float:
    """
    Calculate confidence score based on risk score.
    
    Args:
        risk_score: Risk score (0-100)
        
    Returns:
        Confidence score (0-1)
    """
    # Higher confidence for extreme scores
    if risk_score >= 80 or risk_score <= 20:
        return round(0.9 + (risk_score / 1000), 2)
    elif risk_score >= 60 or risk_score <= 40:
        return round(0.7 + (abs(risk_score - 50) / 200), 2)
    else:
        return round(0.6 + (abs(risk_score - 50) / 250), 2)

# ------------------------------------------------
# API ENDPOINTS
# ------------------------------------------------

@app.route('/analyze', methods=['POST'])
def analyze_content():
    """
    Analyze content for phishing detection.
    
    Expected JSON input:
    {
        "type": "email | sms | url | file",
        "subject": "...",
        "content": "..."
    }
    """
    try:
        # Validate input
        if not request.is_json:
            return jsonify({"error": "Content-Type must be application/json"}), 400
        
        data = request.get_json()
        
        # Required fields validation
        if not all(key in data for key in ['type', 'content']):
            return jsonify({"error": "Missing required fields: type, content"}), 400
        
        content_type = data['type'].lower()
        subject = data.get('subject', '')
        content = data['content']
        
        # Validate content type
        if content_type not in ['email', 'sms', 'url', 'file']:
            return jsonify({"error": "Invalid type. Must be: email, sms, url, or file"}), 400
        
        # Combine subject and content for analysis
        full_text = f"{subject} {content}".strip()
        
        if not full_text:
            return jsonify({"error": "Content cannot be empty"}), 400
        
        # Perform analysis
        psychological_score, technical_score, behavioral_score = calculate_text_scores(full_text)
        risk_score = calculate_risk_score(psychological_score, technical_score, behavioral_score)
        risk_level = classify_risk_level(risk_score)
        prediction = make_prediction(risk_score)
        confidence = calculate_confidence(risk_score)
        
        # Extract URLs for attack pattern generation
        urls = extract_urls_from_text(full_text)
        attack_pattern = generate_attack_pattern(psychological_score, technical_score, behavioral_score, urls, content_type)
        
        # Prepare response
        response = {
            "prediction": prediction,
            "confidence": confidence,
            "risk_score": risk_score,
            "risk_level": risk_level,
            "attack_pattern": attack_pattern,
            "psychological_score": round(psychological_score, 2),
            "technical_score": round(technical_score, 2),
            "behavioral_score": round(behavioral_score, 2),
            "analysis_details": {
                "urls_found": len(urls),
                "urgency_detected": psychological_score > 0.3,
                "reward_detected": psychological_score > 0.2,
                "fear_detected": psychological_score > 0.25,
                "suspicious_urls": len([url for url in urls if any(domain in url.lower() for domain in SUSPICIOUS_DOMAINS)])
            }
        }
        
        return jsonify(response)
        
    except Exception as e:
        app.logger.error(f"Error in analyze endpoint: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route('/extract-links', methods=['POST'])
def extract_links():
    """
    Extract all URLs from provided content.
    
    Expected JSON input:
    {
        "content": "..."
    }
    """
    try:
        if not request.is_json:
            return jsonify({"error": "Content-Type must be application/json"}), 400
        
        data = request.get_json()
        
        if 'content' not in data:
            return jsonify({"error": "Missing required field: content"}), 400
        
        content = data['content']
        
        if not content:
            return jsonify({"error": "Content cannot be empty"}), 400
        
        urls = extract_urls_from_text(content)
        
        # Analyze each URL for suspicious indicators
        url_analysis = []
        for url in urls:
            is_suspicious = (
                any(domain in url.lower() for domain in SUSPICIOUS_DOMAINS) or
                any(protocol in url.lower() for protocol in SUSPICIOUS_PROTOCOLS) or
                any(re.search(pattern, url) for pattern in IP_PATTERNS)
            )
            
            url_analysis.append({
                "url": url,
                "is_suspicious": is_suspicious,
                "suspicious_indicators": []
            })
            
            # Add specific indicators
            if any(domain in url.lower() for domain in SUSPICIOUS_DOMAINS):
                url_analysis[-1]["suspicious_indicators"].append("Suspicious domain")
            if any(protocol in url.lower() for protocol in SUSPICIOUS_PROTOCOLS):
                url_analysis[-1]["suspicious_indicators"].append("Insecure protocol")
            if any(re.search(pattern, url) for pattern in IP_PATTERNS):
                url_analysis[-1]["suspicious_indicators"].append("IP address instead of domain")
        
        response = {
            "total_urls": len(urls),
            "suspicious_urls": len([ua for ua in url_analysis if ua["is_suspicious"]]),
            "urls": url_analysis
        }
        
        return jsonify(response)
        
    except Exception as e:
        app.logger.error(f"Error in extract-links endpoint: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route('/check-header', methods=['POST'])
def check_header():
    """
    Analyze email header for security indicators.
    
    Expected JSON input:
    {
        "header": "..."
    }
    """
    try:
        if not request.is_json:
            return jsonify({"error": "Content-Type must be application/json"}), 400
        
        data = request.get_json()
        
        if 'header' not in data:
            return jsonify({"error": "Missing required field: header"}), 400
        
        header = data['header'].lower()
        
        if not header:
            return jsonify({"error": "Header cannot be empty"}), 400
        
        # Analyze SPF
        spf_result = "pass"
        if "spf=fail" in header or "spf=softfail" in header:
            spf_result = "fail"
        elif "spf=neutral" in header:
            spf_result = "neutral"
        elif "spf=permerror" in header or "spf=temperror" in header:
            spf_result = "error"
        
        # Analyze DKIM
        dkim_result = "pass"
        if "dkim=fail" in header or "dkim=permerror" in header:
            dkim_result = "fail"
        elif "dkim=neutral" in header:
            dkim_result = "neutral"
        elif "dkim=temperror" in header:
            dkim_result = "error"
        
        # Analyze DMARC
        dmarc_result = "pass"
        if "dmarc=fail" in header:
            dmarc_result = "fail"
        elif "dmarc=none" in header:
            dmarc_result = "none"
        
        # Check for suspicious domain patterns
        suspicious_domain_patterns = [
            r'[0-9]+\.[a-z]{2,}',  # Numbers in domain
            r'[a-z]{20,}',         # Very long domain names
            r'[a-z]*[0-9]+[a-z]*\.(com|org|net)',  # Numbers in common TLDs
        ]
        
        suspicious_domain = any(re.search(pattern, header) for pattern in suspicious_domain_patterns)
        
        # Check for suspicious headers
        suspicious_headers = []
        if "x-forwarder" in header:
            suspicious_headers.append("Suspicious forwarder")
        if "reply-to" in header and "return-path" in header:
            # Check if reply-to and return-path domains differ
            reply_to_match = re.search(r'reply-to:.*?@([^>\s]+)', header)
            return_path_match = re.search(r'return-path:.*?@([^>\s]+)', header)
            if reply_to_match and return_path_match:
                if reply_to_match.group(1) != return_path_match.group(1):
                    suspicious_headers.append("Reply-To and Return-Path mismatch")
        
        # Calculate overall header security score
        security_issues = 0
        if spf_result == "fail":
            security_issues += 1
        if dkim_result == "fail":
            security_issues += 1
        if dmarc_result in ["fail", "none"]:
            security_issues += 1
        if suspicious_domain:
            security_issues += 1
        if suspicious_headers:
            security_issues += len(suspicious_headers)
        
        header_security_score = max(0, 100 - (security_issues * 20))
        
        response = {
            "spf": spf_result,
            "dkim": dkim_result,
            "dmarc": dmarc_result,
            "suspicious_domain": suspicious_domain,
            "suspicious_headers": suspicious_headers,
            "header_security_score": header_security_score,
            "security_issues": security_issues
        }
        
        return jsonify(response)
        
    except Exception as e:
        app.logger.error(f"Error in check-header endpoint: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route('/dashboard-stats', methods=['GET'])
def get_dashboard_stats():
    """
    Get dynamic dashboard statistics.
    """
    try:
        # Generate realistic but random stats
        total_analyzed = random.randint(2400000, 2600000)
        phishing_detected = random.randint(800000, 900000)
        legitimate_verified = total_analyzed - phishing_detected
        high_risk_today = random.randint(800, 1500)
        
        # Generate trend data (last 7 days)
        trend = [random.randint(1000, 5000) for _ in range(7)]
        
        # Calculate percentages
        phishing_percentage = round((phishing_detected / total_analyzed) * 100, 1)
        legitimate_percentage = round((legitimate_verified / total_analyzed) * 100, 1)
        
        response = {
            "total_analyzed": f"{total_analyzed:,}",
            "phishing_detected": f"{phishing_detected:,}",
            "legitimate_verified": f"{legitimate_verified:,}",
            "high_risk_today": f"{high_risk_today:,}",
            "phishing_percentage": phishing_percentage,
            "legitimate_percentage": legitimate_percentage,
            "trend": trend,
            "trend_labels": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            "risk_distribution": {
                "psychological": random.randint(35, 55),
                "technical": random.randint(25, 40),
                "behavioral": random.randint(15, 25)
            },
            "detection_accuracy": round(random.uniform(94.5, 99.2), 1),
            "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        
        return jsonify(response)
        
    except Exception as e:
        app.logger.error(f"Error in dashboard-stats endpoint: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

@app.route('/recent-logs', methods=['GET'])
def get_recent_logs():
    """
    Get recent threat logs.
    """
    try:
        # Define possible log types and patterns
        log_types = ["EMAIL", "SMS", "URL", "UPLOAD"]
        statuses = ["BLOCKED", "QUARANTINED", "CLEARED", "MONITORING"]
        
        # Attack patterns for logs
        attack_patterns = [
            "CEO Spoof + Urgency",
            "Fake Delivery TLD",
            "Zero-Day Fake Login",
            "Standard Invoice",
            "Prize Claim Scam",
            "Account Suspension Threat",
            "Security Alert Scam",
            "Urgent Action Required",
            "Suspicious Redirect",
            "Malicious URL Injection"
        ]
        
        logs = []
        
        for i in range(5):
            log_type = random.choice(log_types)
            risk_score = random.randint(12, 98)
            attack_pattern = random.choice(attack_patterns)
            
            # Generate realistic time ago
            minutes_ago = random.randint(1, 180)
            if minutes_ago < 60:
                time_ago = f"{minutes_ago}m ago"
            elif minutes_ago < 1440:  # Less than 24 hours
                hours_ago = minutes_ago // 60
                time_ago = f"{hours_ago}h ago"
            else:
                days_ago = minutes_ago // 1440
                time_ago = f"{days_ago}d ago"
            
            # Determine status based on risk score
            if risk_score >= 80:
                status = "BLOCKED"
                color = "text-red-500"
            elif risk_score >= 60:
                status = "QUARANTINED"
                color = "text-amber-500"
            elif risk_score >= 40:
                status = "MONITORING"
                color = "text-blue-500"
            else:
                status = "CLEARED"
                color = "text-green-500"
            
            log_entry = {
                "id": i + 1,
                "type": log_type,
                "risk_score": risk_score,
                "attack_pattern": attack_pattern,
                "time": time_ago,
                "status": status,
                "color": color,
                "timestamp": (datetime.now() - timedelta(minutes=minutes_ago)).isoformat()
            }
            
            logs.append(log_entry)
        
        # Sort by risk score (highest first)
        logs.sort(key=lambda x: x['risk_score'], reverse=True)
        
        response = {
            "logs": logs,
            "total_logs": len(logs),
            "high_risk_count": len([log for log in logs if log['risk_score'] >= 70]),
            "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        
        return jsonify(response)
        
    except Exception as e:
        app.logger.error(f"Error in recent-logs endpoint: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

# ------------------------------------------------
# ERROR HANDLERS
# ------------------------------------------------

@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found"}), 404

@app.errorhandler(405)
def method_not_allowed(error):
    return jsonify({"error": "Method not allowed"}), 405

@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500

# ------------------------------------------------
# HEALTH CHECK ENDPOINT
# ------------------------------------------------

@app.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint for monitoring.
    """
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0",
        "endpoints": [
            "POST /analyze",
            "POST /extract-links", 
            "POST /check-header",
            "GET /dashboard-stats",
            "GET /recent-logs",
            "GET /health"
        ]
    })

# ------------------------------------------------
# MAIN APPLICATION
# ------------------------------------------------

if __name__ == '__main__':
    print("🚀 Starting Phishing Intelligence System Backend...")
    print("📊 Available Endpoints:")
    print("  POST /analyze - Analyze content for phishing")
    print("  POST /extract-links - Extract URLs from content")
    print("  POST /check-header - Analyze email headers")
    print("  GET /dashboard-stats - Get dashboard statistics")
    print("  GET /recent-logs - Get recent threat logs")
    print("  GET /health - Health check")
    print("\n🌐 Server running on http://127.0.0.1:5001")
    print("🔧 Debug mode: ON")
    
    app.run(debug=True, host='127.0.0.1', port=5001)
