import re

class LinguisticEngine:
    def __init__(self):
        self.triggers = {
            "urgency": ["urgent", "immediately", "now", "asap", "deadline", "expires", "last chance", "24 hours"],
            "fear": ["suspend", "blocked", "terminated", "warning", "unauthorized", "security breach", "police", "legal"],
            "authority": ["official", "bank", "government", "ceo", "director", "administrator", "support team"],
            "reward": ["won", "prize", "free", "reward", "gift", "claimed", "congratulations", "bonus"],
            "emotional": ["help", "victim", "poor", "unfortunate", "sad", "desperate", "trust me", "please"]
        }

    def analyze(self, text):
        text_lower = text.lower()
        scores = {}
        total_matches = 0
        
        for trigger, keywords in self.triggers.items():
            matches = sum(1 for word in keywords if word in text_lower)
            scores[trigger] = min(matches * 25, 100)
            total_matches += matches
            
        # Aggregate score for overall psychological impact
        urgency_score = scores.get("urgency", 0)
        fear_score = scores.get("fear", 0)
        authority_score = scores.get("authority", 0)
        
        aggregate_score = min((urgency_score + fear_score + authority_score) / 3 * 1.5, 100)
        
        return {
            "urgency": urgency_score,
            "fear": fear_score,
            "authority": authority_score,
            "aggregate_score": aggregate_score,
            "total_matches": total_matches,
            "scores": scores
        }
