import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import joblib
import os
import re
from urllib.parse import urlparse

# Path to the dataset
DATA_PATH = r'c:\Users\Acer\Downloads\phishing_mlcorefrmak - Copy\phishing_mlcore - Copy\backend\ml_co\data\final_dataset_with_all_features_v3.1.csv'
MODEL_SAVE_PATH = r'c:\Users\Acer\Downloads\phishing_mlcorefrmak - Copy\phishing_mlcore - Copy\backend\ml_co\models\url_model.pkl'
FEATURES_SAVE_PATH = r'c:\Users\Acer\Downloads\phishing_mlcorefrmak - Copy\phishing_mlcore - Copy\backend\ml_co\models\url_features.pkl'

def train_url_model():
    print("Loading dataset...")
    # Load 100k rows for faster training while maintaining good representation
    df = pd.read_csv(DATA_PATH, nrows=100000)
    
    # 0: benign, 1: defacement, 2: phishing, 3: malware
    # For simplicity, we want Phishing vs Not Phishing (or multi-class)
    # Let's do multi-class to keep the rich info
    
    # Select features that we can reasonably extract at inference time
    # Most of these are lexical or easily calculated
    feature_cols = [
        'url_len', '@', '?', '-', '=', '.', '#', '%', '+', '$', '!', '*', '//', 'digits', 'letters',
        'abnormal_url', 'https', 'Shortining_Service', 'having_ip_address'
    ]
    
    X = df[feature_cols]
    y = df['label']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print(f"Training Random Forest on {len(X_train)} samples...")
    model = RandomForestClassifier(n_estimators=100, max_depth=20, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    print("\nModel Evaluation:")
    print(f"Accuracy: {accuracy_score(y_test, y_pred):.4f}")
    print(classification_report(y_test, y_pred))
    
    # Create models directory if it doesn't exist
    os.makedirs(os.path.dirname(MODEL_SAVE_PATH), exist_ok=True)
    
    print(f"Saving model to {MODEL_SAVE_PATH}...")
    joblib.dump(model, MODEL_SAVE_PATH)
    joblib.dump(feature_cols, FEATURES_SAVE_PATH)
    print("Done!")

if __name__ == "__main__":
    train_url_model()
