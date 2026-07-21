import re

class BehavioralEngine:
    def __init__(self):
        pass

    def analyze(self, text):
        score = 0
        text_lower = text.lower()
        
        # 1. Excessive Capitalization (>30%)
        capitals = sum(1 for c in text if c.isupper())
        total_chars = len(text) or 1
        cap_ratio = capitals / total_chars
        if cap_ratio > 0.3:
            score += 40
            
        # 2. Multiple Exclamation Marks
        if "!!!" in text:
            score += 30
            
        # 3. Repeated Words
        words = text_lower.split()
        has_repetition = len(words) != len(set(words))
        if has_repetition:
            score += 30
            
        behavioral_anomaly = min(score, 100)
        
        return {
            "score": behavioral_anomaly,
            "behavioral_anomaly": behavioral_anomaly, # For Radar
            "metrics": {
                "cap_ratio": round(cap_ratio, 2),
                "has_repetition": has_repetition
            }
        }
