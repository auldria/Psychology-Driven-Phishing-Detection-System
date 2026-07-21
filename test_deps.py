try:
    import flask
    import flask_cors
    import joblib
    import numpy
    import scipy
    import sklearn
    print("ALL_OK")
except ImportError as e:
    print(f"MISSING: {e.name}")
