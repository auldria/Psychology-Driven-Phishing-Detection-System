class PersonaProfiler:
    def __init__(self):
        self.personas = {
            "URGENT_AUTHORITY": {
                "name": "The Urgent Authority",
                "tactics": ["Hierarchical Pressure", "Time-Boxing", "Compliance Demand"],
                "description": "Utilizes a position of power combined with strict deadlines to bypass critical thinking."
            },
            "GENEROUS_BENEFACTOR": {
                "name": "The Generous Benefactor",
                "tactics": ["Incentive Baiting", "Positive Affect Manipulation", "False Reciprocity"],
                "description": "Exploits greed and optimism by offering unrealistic rewards or prizes."
            },
            "SECURITY_ANALYST": {
                "name": "The Concerned Security Analyst",
                "tactics": ["Technical Scare Tactic", "Sense of Crisis", "Protective Masking"],
                "description": "Masquerades as a helpful security professional to 'fix' a non-existent threat."
            },
            "HELPFUL_SUPPORT": {
                "name": "The Helpful Support",
                "tactics": ["Trust Building", "Assistance Lure", "Official Impersonation"],
                "description": "Builds rapport through an offer of assistance to extract credentials."
            },
            "MULTI_VECTOR": {
                "name": "The Multi-Vector Manipulator",
                "tactics": ["Compound Psychological Pressure", "Cognitive Overload"],
                "description": "Combines multiple triggers to overwhelm the user's defensive mechanisms."
            },
            "DECEPTIVE_INFRASTRUCTURE": {
                "name": "Deceptive Infrastructure",
                "tactics": ["IP Obfuscation", "Technical Masking", "Host Mimicry"],
                "description": "Uses suspicious technical routing or raw IP addresses to bypass standard domain-based filters."
            },
            "SUSPICIOUS_ANOMALY": {
                "name": "Unverified Intelligence Anomaly",
                "tactics": ["Domain-Pattern Mismatch", "Heuristic Flag"],
                "description": "Displays technical characteristics often associated with phishing, requiring further manual verification."
            },
            "SAFE_BASELINE": {
                "name": "Verified Safe Communication",
                "tactics": ["Standard Protocol", "Neutral Tone", "Verified Domain"],
                "description": "Represents standard, non-malicious communication with no detected risk or manipulation tactics."
            }
        }

    def profile(self, psych_results, tech_results, prediction):
        # Normalize prediction strings from analyze.py
        p = prediction.lower()
        
        if p == "safe":
            return self.personas["SAFE_BASELINE"]
            
        scores = psych_results["scores"]
        
        # 1. Psychological Triggers
        if scores["urgency"] > 40 and scores["authority"] > 40:
            return self.personas["URGENT_AUTHORITY"]
        elif scores["reward"] > 50:
            return self.personas["GENEROUS_BENEFACTOR"]
        elif scores["fear"] > 50 and tech_results["score"] > 40:
            return self.personas["SECURITY_ANALYST"]
        elif scores["emotional"] > 40 and scores["authority"] > 30:
            return self.personas["HELPFUL_SUPPORT"]
        elif psych_results["total_matches"] > 4:
            return self.personas["MULTI_VECTOR"]
            
        # 2. Technical Callbacks (If no psych triggers but high tech risk)
        if p == "phishing":
            return self.personas["DECEPTIVE_INFRASTRUCTURE"]
        elif p == "suspicious":
            return self.personas["SUSPICIOUS_ANOMALY"]
            
        return self.personas["SAFE_BASELINE"]
