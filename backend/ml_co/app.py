from flask import Flask, jsonify
from flask_cors import CORS
import psyshield_config
from database import init_db
from routes.analyze import analyze_bp
from routes.reports import reports_bp
from routes.dashboard import dashboard_bp
from routes.stats import stats_bp
from routes.intelligence import intelligence_bp
from routes.auth import auth_bp
from routes.awareness import awareness_bp
from routes.analytics import analytics_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(psyshield_config.Config)
    
    # Enable CORS for React frontend
    CORS(app)
    
    # Initialize Database
    with app.app_context():
        init_db()
    
    # Register Blueprints
    app.register_blueprint(analyze_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(stats_bp)
    app.register_blueprint(intelligence_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(awareness_bp)
    app.register_blueprint(analytics_bp)

    
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            "status": "healthy",
            "system": "PsyShield Intelligence System",
            "version": "3.0.0-modular"
        })

    return app

if __name__ == "__main__":
    app = create_app()
    print(f"PsyShield Backend Starting on port {psyshield_config.Config.PORT}...")
    app.run(debug=True, port=psyshield_config.Config.PORT)
