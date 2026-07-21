import sys
import os

# Ensure the current directory is in the path
sys.path.append(os.getcwd())

try:
    from engines.persona_profiler import PersonaProfiler
    from engines.linguistic_engine import LinguisticEngine
    from engines.technical_engine import TechnicalEngine
    from engines.behavioral_engine import BehavioralEngine
    from ml.inference import MLInference
    from psyshield_config import Config
    
    p = PersonaProfiler()
    l = LinguisticEngine()
    t = TechnicalEngine()
    b = BehavioralEngine()
    m = MLInference(Config.MODEL_DIR)
    
    print("SUCCESS: All engines and ML modules imported and initialized correctly.")
except Exception as e:
    print(f"FAILURE: {e}")
    import traceback
    traceback.print_exc()
