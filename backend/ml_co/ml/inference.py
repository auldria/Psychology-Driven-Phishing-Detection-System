import joblib
import os
import numpy as np
from scipy.sparse import hstack, csr_matrix

class MLInference:
    def __init__(self, model_dir):
        self.model_path = os.path.join(model_dir, 'rf_model.pkl')
        self.vectorizer_path = os.path.join(model_dir, 'tfidf_vectorizer.pkl')
        self.model = None
        self.vectorizer = None
        
        try:
            if os.path.exists(self.model_path):
                self.model = joblib.load(self.model_path)
                print(f"ML: Loaded model from {self.model_path}")
            if os.path.exists(self.vectorizer_path):
                self.vectorizer = joblib.load(self.vectorizer_path)
                print(f"ML: Loaded vectorizer from {self.vectorizer_path}")
        except Exception as e:
            print(f"ML Inference Init Error: {e}")

    def predict(self, text, psych_res, tech_res, behave_res):
        if not self.model or not self.vectorizer:
            return 0.5, "Heuristic Fallback"
            
        try:
            # 1. TF-IDF Vectorization (5000 features)
            text_vec = self.vectorizer.transform([text])
            
            # 2. Build 11 extra hybrid features
            extra_features = [
                psych_res.get("urgency", 0) / 100.0,
                psych_res.get("fear", 0) / 100.0,
                psych_res.get("authority", 0) / 100.0,
                psych_res.get("reward", 0) / 100.0,
                psych_res.get("emotional", 0) / 100.0,
                psych_res.get("aggregate_score", 0) / 100.0,
                tech_res.get("technical_risk", 0) / 100.0,
                tech_res.get("link_count", 0) / 10.0, # Normalizing link count
                behave_res.get("behavioral_anomaly", 0) / 100.0,
                behave_res.get("metrics", {}).get("cap_ratio", 0),
                1.0 if behave_res.get("metrics", {}).get("has_repetition", False) else 0.0
            ]
            
            # 3. Concatenate
            extra_vec = csr_matrix([extra_features])
            hybrid_vec = hstack([text_vec, extra_vec])
            
            # 4. Predict
            prob = self.model.predict_proba(hybrid_vec)[0][1]
            return float(prob), "RandomForest Hybrid Inference"
        except Exception as e:
            print(f"ML Prediction Error: {e}")
            return 0.5, "Error Fallback"
            
    def get_feature_impact(self):
        if not self.model: return {}
        # Simulate feature importance for XAI
        return {
            "linguistic": 0.42,
            "technical": 0.35,
            "behavioral": 0.23
        }
