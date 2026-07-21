import re
import os
import joblib
import numpy as np
from urllib.parse import urlparse

class URLEngine:
    def __init__(self):
        self.suspicious_keywords = [
            "login", "verify", "secure", "account", "update", "banking", 
            "signin", "confirm", "billing", "alert", "support", "active"
        ]
        self.brands = ["paypal", "google", "microsoft", "apple", "wellsfargo", "amazon", "netflix"]
        self.suspicious_tlds = [".xyz", ".top", ".club", ".online", ".site", ".ru", ".tk"]
        self.high_trust_domains = [
            "google.com", "google.co.in", "youtube.com", "facebook.com", "instagram.com", 
            "twitter.com", "linkedin.com", "microsoft.com", "apple.com", "amazon.com", 
            "netflix.com", "paypal.com", "github.com", "stackoverflow.com", "gmail.com"
        ]
        
        # ML Model Paths
        self.model_path = r'c:\Users\Acer\Downloads\phishing_mlcorefrmak - Copy\phishing_mlcore - Copy\backend\ml_co\models\url_model.pkl'
        self.features_path = r'c:\Users\Acer\Downloads\phishing_mlcorefrmak - Copy\phishing_mlcore - Copy\backend\ml_co\models\url_features.pkl'
        self.model = None
        self.feature_cols = None
        
        try:
            if os.path.exists(self.model_path):
                self.model = joblib.load(self.model_path)
                self.feature_cols = joblib.load(self.features_path)
                print(f"URL Engine: Loaded ML model from {self.model_path}")
        except Exception as e:
            print(f"URL Engine ML Load Error: {e}")

    def extract_features(self, url):
        parsed = urlparse(url)
        domain = parsed.netloc or url.split('/')[0]
        
        features = {
            'url_len': len(url),
            '@': url.count('@'),
            '?': url.count('?'),
            '-': url.count('-'),
            '=': url.count('='),
            '.': url.count('.'),
            '#': url.count('#'),
            '%': url.count('%'),
            '+': url.count('+'),
            '$': url.count('$'),
            '!': url.count('!'),
            '*': url.count('*'),
            '//': url.count('//'),
            'digits': sum(c.isdigit() for c in url),
            'letters': sum(c.isalpha() for c in url),
            'abnormal_url': 1 if domain not in url else 0,
            'https': 1 if url.startswith('https') else 0,
            'Shortining_Service': 1 if re.search(r'bit\.ly|goo\.gl|tinyurl|t\.co', url) else 0,
            'having_ip_address': 1 if re.search(r'(([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])\.){3}([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])', url) else 0
        }
        return features

    def analyze(self, url):
        score = 0
        patterns = []
        ml_prob = 0
        
        # 1. ML Analysis (Primary)
        if self.model:
            try:
                feat_dict = self.extract_features(url)
                # Create input vector in correct order
                feat_vec = [feat_dict[col] for col in self.feature_cols]
                # Prob of phishing (label 2) or malware (label 3)
                probs = self.model.predict_proba([feat_vec])[0]
                # Label indices: 0: benign, 1: defacement, 2: phishing, 3: malware
                # We factor in everything except benign (0)
                ml_prob = 1.0 - probs[0] 
                score = int(ml_prob * 100)
                
                if ml_prob > 0.5:
                    patterns.append(f"ML Model detected high risk (Probability: {ml_prob:.2f})")
            except Exception as e:
                print(f"URL Engine ML Inference Error: {e}")

        # 2. Lexical/Heuristic Analysis (Secondary/Fallback)
        heuristic_score = 0
        try:
            parsed = urlparse(url)
            domain = parsed.netloc or url.split('/')[0]
            
            if "-" in domain:
                patterns.append("Hyphenated Domain")
                heuristic_score += 10
            if domain.count(".") > 2:
                patterns.append("Excessive Subdomains")
                heuristic_score += 10
            if any(tld in domain.lower() for tld in self.suspicious_tlds):
                patterns.append("Suspicious TLD")
                heuristic_score += 25
                
            found_keywords = [kw for kw in self.suspicious_keywords if kw in url.lower()]
            if found_keywords:
                patterns.append(f"Suspicious Keywords: {', '.join(found_keywords)}")
                heuristic_score += len(found_keywords) * 15
                
            for brand in self.brands:
                if brand in domain.lower() and domain.lower() != brand:
                    if f".{brand}." not in domain.lower() and not domain.lower().endswith(brand + ".com"):
                        patterns.append(f"Potential Brand Spoofing: {brand}")
                        heuristic_score += 35
                        break

        except Exception as e:
            print(f"URL Engine Heuristic Error: {e}")

        # Combine scores (max of ML and Heuristics for conservative detection)
        score = max(score, heuristic_score)

        # 3. High-Trust Domain Override
        # Check for exact match or subdomain match (e.g. google.com or mail.google.com, but NOT fake-google.com)
        is_high_trust = any(domain.lower() == trusted or domain.lower().endswith("." + trusted) for trusted in self.high_trust_domains)
        
        # We also treat the big brands as high trust if they match exactly
        is_exact_brand = any(domain.lower() == brand + ".com" or domain.lower().endswith("." + brand + ".com") for brand in self.brands)
        
        if is_high_trust or is_exact_brand:
            # If it's a verified legitimate domain, override false positives
            final_score = min(score, 10)
            if "High-Trust Domain Verification Pass" not in patterns:
                patterns.append("High-Trust Domain Verification Pass")
            # Remove the ML false positive message if it exists
            patterns = [p for p in patterns if not p.startswith("ML Model detected high risk")]
        else:
            final_score = min(max(score, 0), 100)
        
        return {
            "score": final_score,
            "patterns": patterns,
            "risk_intensity": final_score,
            "ml_probability": ml_prob
        }
