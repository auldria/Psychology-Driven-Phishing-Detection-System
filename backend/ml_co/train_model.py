import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from xgboost import XGBClassifier

# ----------------------------
# LOAD DATASET
# ----------------------------

df = pd.read_csv("data/master_dataset.csv")
print(df.columns)  # make sure file name is correct

X = df["text"]
y = df["label"]   # 1 = phishing, 0 = legitimate
import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from xgboost import XGBClassifier
from scipy.sparse import hstack, csr_matrix

# ----------------------------
# PSYCHOLOGICAL FEATURES
# ----------------------------

def psychological_features(text):
    text = text.lower()

    urgency_words = ["urgent", "immediately", "now", "asap"]
    fear_words = ["suspend", "blocked", "terminated", "warning"]
    reward_words = ["won", "prize", "free", "reward"]
    authority_words = ["bank", "paypal", "government", "official"]
    scarcity_words = ["limited", "expires", "only today"]

    return [
        sum(word in text for word in urgency_words),
        sum(word in text for word in fear_words),
        sum(word in text for word in reward_words),
        sum(word in text for word in authority_words),
        sum(word in text for word in scarcity_words)
    ]

# ----------------------------
# STRUCTURAL FEATURES
# ----------------------------

def structural_features(text):
    return [
        text.count("!"),
        text.count("?"),
        sum(c.isupper() for c in text) / (len(text)+1),
        text.count("$"),
        sum(c.isdigit() for c in text),
        len(text)
    ]

# ----------------------------
# LOAD DATA
# ----------------------------

df = pd.read_csv("data/master_dataset.csv")

X_text = df["text"]
y = df["label"]

# ----------------------------
# TF-IDF
# ----------------------------

vectorizer = TfidfVectorizer(max_features=5000)
X_tfidf = vectorizer.fit_transform(X_text)

# ----------------------------
# ADD EXTRA FEATURES
# ----------------------------

psych_features = np.array([psychological_features(t) for t in X_text])
struct_features = np.array([structural_features(t) for t in X_text])

psych_sparse = csr_matrix(psych_features)
struct_sparse = csr_matrix(struct_features)

X_final = hstack([X_tfidf, psych_sparse, struct_sparse])

# ----------------------------
# SPLIT
# ----------------------------

X_train, X_test, y_train, y_test = train_test_split(
    X_final, y, test_size=0.2, random_state=42
)

# ----------------------------
# TRAIN MODELS
# ----------------------------

lr_model = LogisticRegression(max_iter=1000)
lr_model.fit(X_train, y_train)
print("LR Accuracy:", accuracy_score(y_test, lr_model.predict(X_test)))

rf_model = RandomForestClassifier(n_estimators=200)
rf_model.fit(X_train, y_train)
print("RF Accuracy:", accuracy_score(y_test, rf_model.predict(X_test)))

xgb_model = XGBClassifier(eval_metric='logloss')
xgb_model.fit(X_train, y_train)
print("XGB Accuracy:", accuracy_score(y_test, xgb_model.predict(X_test)))

# ----------------------------
# SAVE
# ----------------------------

joblib.dump(lr_model, "lr_model.pkl")
joblib.dump(rf_model, "rf_model.pkl")
joblib.dump(xgb_model, "xgb_model.pkl")
joblib.dump(vectorizer, "tfidf_vectorizer.pkl")

print("Hybrid models saved successfully.")
# ----------------------------
# TF-IDF
# ----------------------------

vectorizer = TfidfVectorizer(max_features=5000)
X_tfidf = vectorizer.fit_transform(X)

# ----------------------------
# TRAIN TEST SPLIT
# ----------------------------

X_train, X_test, y_train, y_test = train_test_split(
    X_tfidf, y, test_size=0.2, random_state=42
)

# ----------------------------
# LOGISTIC REGRESSION
# ----------------------------

lr_model = LogisticRegression(max_iter=1000)
lr_model.fit(X_train, y_train)

lr_pred = lr_model.predict(X_test)
print("Logistic Regression Accuracy:",
      accuracy_score(y_test, lr_pred))

# ----------------------------
# RANDOM FOREST
# ----------------------------

rf_model = RandomForestClassifier(n_estimators=200)
rf_model.fit(X_train, y_train)

rf_pred = rf_model.predict(X_test)
print("Random Forest Accuracy:",
      accuracy_score(y_test, rf_pred))

# ----------------------------
# XGBOOST
# ----------------------------

xgb_model = XGBClassifier(use_label_encoder=False,
                          eval_metric='logloss')
xgb_model.fit(X_train, y_train)

xgb_pred = xgb_model.predict(X_test)
print("XGBoost Accuracy:",
      accuracy_score(y_test, xgb_pred))

# ----------------------------
# SAVE MODELS
# ----------------------------

joblib.dump(lr_model, "lr_model.pkl")
joblib.dump(rf_model, "rf_model.pkl")
joblib.dump(xgb_model, "xgb_model.pkl")
joblib.dump(vectorizer, "tfidf_vectorizer.pkl")

print("All models saved successfully.")