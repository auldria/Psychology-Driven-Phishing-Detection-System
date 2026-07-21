import re
from engines.url_engine import URLEngine
from engines.file_engine import FileEngine

class TechnicalEngine:
    def __init__(self):
        self.url_engine = URLEngine()
        self.file_engine = FileEngine()
        self.suspicious_patterns = [
            r"http://", r"bit\.ly", r"\.xyz", r"\.ru", r"\.tk", 
            r"verify-", r"login-", r"account-", r"secure-", r"banking-"
        ]

    def analyze(self, text, content_type='email'):
        text_lower = text.lower()
        
        # 1. URL Detection and Analysis (Improved Regex to catch raw domains)
        links = re.findall(r'(?:http[s]?://|www\.)?[\w.-]+\.[a-zA-Z]{2,}(?:/[\w.-]*)*', text)
        url_results = []
        max_url_score = 0
        all_patterns = []

        # If it's a URL-type scan and no link found by regex, treat the whole text as a URL
        if not links and content_type == 'url':
            links = [text.strip()]

        for link in links:
            res = self.url_engine.analyze(link)
            url_results.append(res)
            max_url_score = max(max_url_score, res["score"])
            all_patterns.extend(res["patterns"])

        # 2. Heuristic Score (legacy support & extra flags)
        technical_risk = max_url_score
        
        # If no links but suspicious keywords in text
        if not links:
            if any(p in text_lower for p in ["verify-", "login-", "secure-"]):
                technical_risk += 20

        technical_risk = min(technical_risk, 100)
        
        return {
            "score": technical_risk,
            "technical_risk": technical_risk, # For Radar
            "link_count": len(links),
            "url_analysis": url_results,
            "patterns": list(set(all_patterns))
        }
