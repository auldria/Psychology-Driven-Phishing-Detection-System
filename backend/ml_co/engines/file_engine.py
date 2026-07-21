import re
import os

class FileEngine:
    def __init__(self):
        self.dangerous_extensions = [".exe", ".scr", ".vbs", ".bat", ".js", ".jar", ".msi"]
        self.macro_patterns = [
            r"AutoOpen", r"AutoExec", r"Shell", r"WScript\.Shell", 
            r"CreateObject", r"Environ", r"ActiveDocument", r"BinaryStream"
        ]

    def analyze(self, filename, content=None):
        score = 0
        patterns = []
        
        # 1. Extension Check
        _, ext = os.path.splitext(filename.lower())
        if ext in self.dangerous_extensions:
            score += 70
            patterns.append(f"High-Risk Extension: {ext}")
        elif ext in [".zip", ".rar", ".7z"]:
            score += 30
            patterns.append("Archive File (Requires Deep Scan)")
        elif ext in [".docm", ".xlsm"]:
            score += 40
            patterns.append("Macro-Enabled Office Document")

        # 2. Heuristic Content Analysis (if text content or metadata provided)
        if content:
            # Check for macros in suspicious text/code strings
            found_macros = [p for p in self.macro_patterns if re.search(p, str(content), re.IGNORECASE)]
            if found_macros:
                score += 50
                patterns.append(f"Suspicious Scripting Patterns: {', '.join(found_macros)}")

            # Extract links from content
            links = re.findall(r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\(\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+', str(content))
            if links:
                score += min(len(links) * 10, 30)
                patterns.append(f"Embedded Links Detected: {len(links)}")

        final_score = min(score, 100)
        return {
            "score": final_score,
            "patterns": patterns,
            "risk_intensity": final_score
        }
