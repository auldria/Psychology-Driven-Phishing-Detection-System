from flask import Blueprint, request, jsonify, send_file
from database import get_db_connection
import json
import io
from fpdf import FPDF
from datetime import datetime

reports_bp = Blueprint('reports', __name__)

class PsyShieldReport(FPDF):
    def header(self):
        self.set_fill_color(15, 23, 42)
        self.rect(0, 0, 210, 40, 'F')
        self.set_font('helvetica', 'B', 24)
        self.set_text_color(255, 255, 255)
        self.cell(0, 20, 'PSYSHIELD INTELLIGENCE', ln=True, align='L')
        self.set_font('helvetica', 'B', 10)
        self.set_text_color(59, 130, 246)
        self.cell(0, 0, 'TACTICAL SECURITY AUDIT REPORT', ln=True, align='L')
        self.ln(20)

    def footer(self):
        self.set_y(-15)
        self.set_font('helvetica', 'I', 8)
        self.set_text_color(128, 128, 128)
        self.cell(0, 10, f'Page {self.page_no()} | Generated on {datetime.now().strftime("%Y-%m-%d %H:%M:%S")} | Confidential', align='C')

@reports_bp.route('/api/reports/export/pdf', methods=['GET'])
def export_pdf():
    try:
        conn = get_db_connection()
        rows = conn.execute('SELECT * FROM scans ORDER BY id DESC LIMIT 50').fetchall()
        conn.close()

        pdf = PsyShieldReport()
        pdf.add_page()
        pdf.set_auto_page_break(auto=True, margin=15)
        
        # Summary Section
        pdf.set_font('helvetica', 'B', 16)
        pdf.set_text_color(0, 0, 0)
        pdf.cell(0, 10, 'Executive Summary', ln=True)
        pdf.set_font('helvetica', '', 10)
        pdf.multi_cell(0, 7, f'This document contains the tactical analysis of the last {len(rows)} security scans performed by the PsyShield Intelligence System. The data includes cross-vector analysis from URL, Email, and SMS sources.')
        pdf.ln(5)

        # Table Header
        pdf.set_fill_color(241, 245, 249)
        pdf.set_font('helvetica', 'B', 9)
        pdf.cell(40, 10, 'Timestamp', border=1, fill=True)
        pdf.cell(20, 10, 'Type', border=1, fill=True)
        pdf.cell(80, 10, 'Subject Reference', border=1, fill=True)
        pdf.cell(25, 10, 'Verdict', border=1, fill=True)
        pdf.cell(25, 10, 'Confidence', border=1, fill=True)
        pdf.ln()

        # Table Rows
        pdf.set_font('helvetica', '', 8)
        
        def clean_text(text):
            return str(text).encode('latin-1', 'replace').decode('latin-1')
            
        for row in rows:
            # Color coding for verdicts
            verdict = clean_text((row['verdict'] or 'Safe').upper())
            if verdict in ['PHISHING', 'SUSPICIOUS']:
                pdf.set_text_color(220, 38, 38) # Red
            else:
                pdf.set_text_color(22, 163, 74) # Green
                
            pdf.cell(40, 8, clean_text(row['timestamp']), border=1)
            pdf.cell(20, 8, clean_text(row['content_type']), border=1)
            
            # Truncate subject for PDF display
            subj = row['subject'] or "N/A"
            if len(subj) > 50: subj = subj[:47] + "..."
            pdf.cell(80, 8, clean_text(subj), border=1)
            
            pdf.cell(25, 8, verdict, border=1)
            
            # Extract confidence from details if possible
            conf = "N/A"
            try:
                if row['details']:
                    details = json.loads(row['details'])
                    conf = f"{float(details.get('confidence', 0)):.1%}"
            except: pass
            
            pdf.cell(25, 8, clean_text(conf), border=1)
            pdf.ln()
            pdf.set_text_color(0, 0, 0) # Reset color

        # Save to memory buffer
        output = io.BytesIO()
        pdf_content = pdf.output(dest='S')
        if isinstance(pdf_content, str):
            pdf_content = pdf_content.encode('latin-1')
        output.write(pdf_content)
        output.seek(0)

        response = send_file(
            output,
            mimetype='application/pdf',
            as_attachment=True,
            download_name=f'PsyShield_Audit_{datetime.now().strftime("%Y%m%d_%H%M%S")}.pdf'
        )
        
        # Ensure frontend can read the filename in cross-origin requests
        response.headers["Access-Control-Expose-Headers"] = "Content-Disposition"
        return response

    except Exception as e:
        print(f"PDF Export Error: {e}")
        return jsonify({"error": str(e)}), 500

@reports_bp.route('/api/reports', methods=['GET'])
@reports_bp.route('/scans', methods=['GET'])
def get_reports():
    try:
        conn = get_db_connection()
        rows = conn.execute('SELECT * FROM scans ORDER BY id DESC LIMIT 100').fetchall()
        conn.close()
        
        reports = []
        for row in rows:
            r = dict(row)
            r['timestamp'] = row['timestamp']
            r['type'] = row['content_type']
            r['prediction'] = row['verdict'] or 'Safe'
            r['risk_level'] = (row['verdict'] or 'Safe').upper()
            r['status'] = "BLOCKED" if row['verdict'] in ['Phishing', 'Suspicious'] else "CLEARED"
            reports.append(r)
            
        return jsonify(reports)
    except Exception as e:
        print(f"Reports Error: {e}")
        return jsonify({"error": str(e)}), 500

@reports_bp.route('/api/reports/<int:report_id>', methods=['DELETE'])
def delete_report(report_id):
    try:
        conn = get_db_connection()
        conn.execute('DELETE FROM scans WHERE id = ?', (report_id,))
        conn.commit()
        conn.close()
        return jsonify({"status": "deleted", "id": report_id})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
