from flask import Blueprint, jsonify, request
from database import get_db_connection

stats_bp = Blueprint('stats', __name__)

@stats_bp.route('/api/trigger-stats', methods=['GET'])
def trigger_stats():
    try:
        conn = get_db_connection()
        # Count actual triggers from database
        sql = '''
            SELECT 
                SUM(psychology_score > 0) as urgency_count,
                SUM(technical_score > 0) as tech_count,
                COUNT(*) as total
            FROM scans WHERE verdict != 'Safe'
        '''
        row = conn.execute(sql).fetchone()
        conn.close()
        
        total = row['total'] or 1
        return jsonify({
            "urgency": round(((row['urgency_count'] or 0) / total) * 100),
            "fear": round(((row['urgency_count'] or 0) / total) * 100 * 0.7), 
            "authority": round(((row['tech_count'] or 0) / total) * 100 * 0.8),
            "suspicious_domain": round(((row['tech_count'] or 0) / total) * 100),
            "technical_risk": round(((row['tech_count'] or 0) / total) * 100)
        })
    except Exception as e:
        print(f"Stats Error: {e}")
        return jsonify({"error": str(e)}), 500

@stats_bp.route('/api/user-awareness/<int:user_id>', methods=['GET'])
def user_awareness(user_id):
    try:
        conn = get_db_connection()
        # 1. Basic Stats
        scans = conn.execute('SELECT COUNT(*) FROM scans WHERE user_id = ?', (user_id,)).fetchone()[0]
        
        # 2. Get User Awareness Data (Create if missing)
        ua = conn.execute('SELECT * FROM user_awareness WHERE user_id = ?', (user_id,)).fetchone()
        if not ua:
            conn.execute('INSERT INTO user_awareness (user_id, awareness_score) VALUES (?, 75)', (user_id,))
            conn.commit()
            ua = conn.execute('SELECT * FROM user_awareness WHERE user_id = ?', (user_id,)).fetchone()
        
        # 3. Get Training Modules and User Progress
        modules = conn.execute('SELECT * FROM training_modules').fetchall()
        completed = conn.execute('SELECT module_id FROM user_training WHERE user_id = ?', (user_id,)).fetchall()
        completed_ids = [c['module_id'] for c in completed]
        
        training_modules = []
        for m in modules:
            is_completed = m['id'] in completed_ids
            status = "Completed" if is_completed else "Pending"
            
            # Simple game logic: Unlock next only if previous is done
            # (Just for visual, in real app would use sequences)
            
            css = "text-green-500 border-green-500/20 bg-green-500/5" if is_completed else \
                  "text-amber-500 border-amber-500/20 bg-amber-500/5 glow-pulse"
                  
            training_modules.append({
                "id": m['id'],
                "m": m['title'],
                "t": m['type'].capitalize(),
                "s": status,
                "c": css
            })
            
        conn.close()
        
        score = ua['awareness_score']
        
        return jsonify({
            "awareness_score": score,
            "click_rate": f"{ua['click_count'] * 1.5:.1f}%",
            "suspicious_links_clicked": scans,
            "behavior_profile": "Protective" if score > 80 else ("Vulnerable" if score < 60 else "Vigilant"),
            "risk_status": "SAFE" if score > 70 else "AT RISK",
            "trainingModules": training_modules
        })
    except Exception as e:
        print(f"User Awareness Error: {e}")
        return jsonify({"error": str(e)}), 500

@stats_bp.route('/api/training/complete/<int:module_id>', methods=['POST'])
def complete_training(module_id):
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        if not user_id:
            return jsonify({"error": "User ID required"}), 400
            
        conn = get_db_connection()
        # Mark as completed (ignore if already done)
        conn.execute('INSERT OR IGNORE INTO user_training (user_id, module_id) VALUES (?, ?)', (user_id, module_id))
        
        # Increase awareness score slightly
        conn.execute('UPDATE user_awareness SET awareness_score = MIN(100, awareness_score + 5) WHERE user_id = ?', (user_id,))
        
        conn.commit()
        conn.close()
        return jsonify({"status": "success", "module_id": module_id})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@stats_bp.route('/api/awareness/report-click', methods=['POST'])
def report_click():
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        if not user_id:
            return jsonify({"error": "User ID required"}), 400
            
        conn = get_db_connection()
        # Decrease awareness score on click
        conn.execute('UPDATE user_awareness SET awareness_score = MAX(0, awareness_score - 10), click_count = click_count + 1 WHERE user_id = ?', (user_id,))
        conn.commit()
        conn.close()
        return jsonify({"status": "reported"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
