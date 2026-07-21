from flask import Blueprint, request, jsonify
from database import get_db_connection
from datetime import datetime

awareness_bp = Blueprint('awareness', __name__)

@awareness_bp.route('/api/user-awareness/<int:user_id>', methods=['GET'])
def get_user_awareness(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Get user awareness data
    cursor.execute('SELECT * FROM user_awareness WHERE user_id = ?', (user_id,))
    awareness = cursor.fetchone()
    
    if not awareness:
        # Create default profile if not exists
        cursor.execute('INSERT INTO user_awareness (user_id) VALUES (?)', (user_id,))
        conn.commit()
        cursor.execute('SELECT * FROM user_awareness WHERE user_id = ?', (user_id,))
        awareness = cursor.fetchone()

    # Get all modules
    cursor.execute('SELECT * FROM training_modules')
    all_modules = cursor.fetchall()
    
    # Get completed modules
    cursor.execute('SELECT module_id FROM user_training WHERE user_id = ?', (user_id,))
    completed_module_ids = [row['module_id'] for row in cursor.fetchall()]
    
    # Merge status for UI
    training_modules = []
    for m in all_modules:
        is_completed = m['id'] in completed_module_ids
        training_modules.append({
            "id": m['id'],
            "m": m['title'],
            "t": m['type'],
            "s": "Completed" if is_completed else "Pending",
            "c": "text-green-500 border-green-500/20 bg-green-500/5" if is_completed 
                 else "text-amber-500 border-amber-500/20 bg-amber-500/5 glow-pulse"
        })

    # Logic for status
    score = awareness['awareness_score']
    status = 'SAFE' if score >= 85 else 'MODERATE' if score >= 60 else 'RISK'
    
    click_rate = "0%"
    if awareness['total_simulations'] > 0:
        click_rate = f"{(awareness['click_count'] / awareness['total_simulations'] * 100):.1f}%"

    response = {
        "awareness_score": score,
        "click_rate": click_rate,
        "behavior_profile": status,
        "risk_status": status,
        "suspicious_links_clicked": awareness['click_count'],
        "trainingModules": training_modules
    }
    
    conn.close()
    return jsonify(response)

@awareness_bp.route('/api/awareness/report-click', methods=['POST'])
def report_click():
    data = request.json
    user_id = data.get('user_id')
    if not user_id:
        return jsonify({"error": "User ID required"}), 400
        
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        UPDATE user_awareness 
        SET click_count = click_count + 1,
            total_simulations = total_simulations + 1,
            awareness_score = MAX(0, awareness_score - 10),
            last_updated = CURRENT_TIMESTAMP
        WHERE user_id = ?
    ''', (user_id,))
    
    conn.commit()
    conn.close()
    return jsonify({"status": "success"})

@awareness_bp.route('/api/training/complete/<int:module_id>', methods=['POST'])
def complete_training(module_id):
    data = request.json
    user_id = data.get('user_id')
    if not user_id:
        return jsonify({"error": "User ID required"}), 400
        
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if already completed
    cursor.execute('SELECT * FROM user_training WHERE user_id = ? AND module_id = ?', (user_id, module_id))
    if not cursor.fetchone():
        cursor.execute('INSERT INTO user_training (user_id, module_id) VALUES (?, ?)', (user_id, module_id))
        cursor.execute('''
            UPDATE user_awareness 
            SET awareness_score = MIN(100, awareness_score + 5),
                last_updated = CURRENT_TIMESTAMP
            WHERE user_id = ?
        ''', (user_id,))
        conn.commit()
        
    conn.close()
    return jsonify({"status": "success"})
