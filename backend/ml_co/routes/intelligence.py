from flask import Blueprint, request, jsonify
import re

intelligence_bp = Blueprint('intelligence', __name__)

@intelligence_bp.route('/extract-links', methods=['POST'])
def extract_links():
    data = request.get_json()
    content = data.get('content', '')
    links = re.findall(r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\(\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+', content)
    return jsonify({"links": list(set(links))})

@intelligence_bp.route('/check-header', methods=['POST'])
def check_header():
    data = request.get_json()
    header = data.get('header', '')
    h_lower = header.lower()
    
    # 1. Flexible SPF/DKIM parsing (supporting : or =)
    spf_match = re.search(r'spf\s*[:=]\s*pass', h_lower)
    dkim_match = re.search(r'dkim\s*[:=]\s*pass', h_lower)
    
    spf = "PASS" if spf_match else "FAIL/NEUTRAL"
    dkim = "PASS" if dkim_match else "FAIL"
    
    # 2. Advanced Domain Trust Verification
    # These high-trust domains should not be flagged by common keywords like 'account'
    high_trust_domains = ["google.com", "microsoft.com", "apple.com", "amazon.com", "netflix.com"]
    is_trusted = any(domain in h_lower for domain in high_trust_domains)
    
    suspicious_keywords = ["verify", "secure", "bank", "update", "account-verify", "login-update"]
    
    # Flag as suspicious ONLY if it has a keyword and is NOT from a trusted domain
    is_suspicious = False
    if not is_trusted:
        is_suspicious = any(kw in h_lower for kw in suspicious_keywords)
        # Check for lookalike domains (e.g., 'netfl1x' or 'g00gle')
        if re.search(r'netfl[i1l]x|g[o0][o0]gle|m[i1l]crosoft', h_lower) and not is_trusted:
             is_suspicious = True

    return jsonify({
        "spf": spf,
        "dkim": dkim,
        "suspicious_domain": "DETECTED" if is_suspicious else "CLEARED"
    })
