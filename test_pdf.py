import sys
sys.path.insert(0, 'backend/ml_co/routes')
from reports import PsyShieldReport
import sqlite3, json, io

try:
    pdf = PsyShieldReport()
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.set_font('helvetica', 'B', 16)
    pdf.cell(0, 10, 'Executive Summary', ln=True)

    rows = [{'timestamp': '2023', 'content_type': 'url', 'subject': 'hello', 'verdict': 'Phishing', 'details': '{}'}]
    pdf.set_font('helvetica', '', 8)
    for row in rows:
        pdf.cell(40, 8, row['timestamp'], border=1)
        pdf.ln()

    print('Success to create pdf.')
    pdf_content = pdf.output(dest='S')
    print('Type of pdf_content:', type(pdf_content))
    output = io.BytesIO()
    if isinstance(pdf_content, str):
        pdf_content = pdf_content.encode('latin-1')
    output.write(pdf_content)
    print('Write to BytesIO success.')
except Exception as e:
    import traceback
    traceback.print_exc()
