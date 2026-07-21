import sqlite3
import json
import io
from database import get_db_connection
from fpdf import FPDF
from reports import PsyShieldReport

def test_export():
    try:
        conn = get_db_connection()
        rows = conn.execute('SELECT * FROM scans ORDER BY id DESC LIMIT 50').fetchall()
        conn.close()

        pdf = PsyShieldReport()
        pdf.add_page()
        pdf.set_auto_page_break(auto=True, margin=15)
        
        pdf.set_font('helvetica', 'B', 16)
        pdf.set_text_color(0, 0, 0)
        pdf.cell(0, 10, 'Executive Summary', ln=True)
        pdf.set_font('helvetica', '', 10)
        pdf.multi_cell(0, 7, f'This document contains the tactical analysis of the last {len(rows)} security scans performed by the PsyShield Intelligence System. The data includes cross-vector analysis from URL, Email, and SMS sources.')
        pdf.ln(5)

        pdf.set_fill_color(241, 245, 249)
        pdf.set_font('helvetica', 'B', 9)
        pdf.cell(40, 10, 'Timestamp', border=1, fill=True)
        pdf.cell(20, 10, 'Type', border=1, fill=True)
        pdf.cell(80, 10, 'Subject Reference', border=1, fill=True)
        pdf.cell(25, 10, 'Verdict', border=1, fill=True)
        pdf.cell(25, 10, 'Confidence', border=1, fill=True)
        pdf.ln()

        pdf.set_font('helvetica', '', 8)
        for row in rows:
            verdict = (row['verdict'] or 'Safe').upper()
            if verdict in ['PHISHING', 'SUSPICIOUS']:
                pdf.set_text_color(220, 38, 38)
            else:
                pdf.set_text_color(22, 163, 74)
                
            pdf.cell(40, 8, str(row['timestamp']), border=1)
            pdf.cell(20, 8, str(row['content_type']), border=1)
            
            subj = row['subject'] or "N/A"
            if len(subj) > 50: subj = subj[:47] + "..."
            
            # encode to latin-1 to avoid fpdf char errors
            # actually let's see if this crashes
            pdf.cell(80, 8, subj, border=1)
            pdf.cell(25, 8, verdict, border=1)
            
            conf = "N/A"
            try:
                if row['details']:
                    details = json.loads(row['details'])
                    conf = f"{float(details.get('confidence', 0)):.1%}"
            except: pass
            
            pdf.cell(25, 8, conf, border=1)
            pdf.ln()
            pdf.set_text_color(0, 0, 0)

        output = io.BytesIO()
        pdf_content = pdf.output(dest='S')
        if isinstance(pdf_content, str):
            pdf_content = pdf_content.encode('latin-1')
        output.write(pdf_content)
        output.seek(0)
        print("Success! output size:", len(output.getvalue()))
    except Exception as e:
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    test_export()
