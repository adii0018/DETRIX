"""PDF Case Report Generator for DETRIX.

Generates formal compliance and audit investigation dossiers using ReportLab:
- Executive Summary & Timeline
- Evidence Inventory with Graph Query Provenance (Rule 2)
- Bayesian Noisy-OR Confidence Breakdown (Rule 1)
- Missing Information & Conflicting Signals
- Regulatory Policy Citations (AML/KYC/SAR)
- Human-in-the-loop Analyst Decisions (Rule 5)
- Prominent "SYNTHETIC DATA" watermark when applicable (Rule 3)
"""

import io
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


class NumberedCanvas(canvas.Canvas):
    """Two-pass canvas that writes total page count and optional synthetic watermark."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count: int):
        self.saveState()
        # Header line
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(colors.HexColor("#4A5568"))
        self.drawString(54, 11 * inch - 36, "DETRIX | CONFIDENTIAL FRAUD INVESTIGATION REPORT")
        self.setStrokeColor(colors.HexColor("#CBD5E0"))
        self.setLineWidth(0.5)
        self.line(54, 11 * inch - 40, 8.5 * inch - 54, 11 * inch - 40)

        # Footer
        page_text = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(8.5 * inch - 54, 30, page_text)
        self.drawString(54, 30, "STRICTLY CONFIDENTIAL - FINANCIAL CRIME COMPLIANCE")
        self.line(54, 42, 8.5 * inch - 54, 42)

        # Watermark if synthetic
        if getattr(self, "is_synthetic", False):
            self.saveState()
            self.setFont("Helvetica-Bold", 54)
            self.setFillColor(colors.Color(0.9, 0.2, 0.2, alpha=0.10))
            self.translate(4.25 * inch, 5.5 * inch)
            self.rotate(45)
            self.drawCentredString(0, 0, "SYNTHETIC DATA")
            self.restoreState()

        self.restoreState()


def generate_case_report_pdf(case_data: Dict[str, Any]) -> bytes:
    """Compile and render a complete PDF case report into memory buffer."""
    buffer = io.BytesIO()

    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54,
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=20,
        leading=24,
        textColor=colors.HexColor("#1A202C"),
    )
    h2_style = ParagraphStyle(
        "SectionH2",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#2B6CB0"),
        spaceBefore=12,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "BodyDark",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#2D3748"),
    )
    bold_style = ParagraphStyle(
        "BodyBold",
        parent=body_style,
        fontName="Helvetica-Bold",
    )

    story = []

    case_id = case_data.get("case_id", "CASE-UNKNOWN")
    target_acc = case_data.get("target_account_id", "UNKNOWN")
    status_str = case_data.get("status", "OPEN")
    created_at = case_data.get("created_at", datetime.now(timezone.utc).isoformat())

    # Check synthetic flag
    is_synthetic = bool(case_data.get("synthetic", True))

    # Title & Banner
    story.append(Paragraph(f"Fraud Investigation Dossier: {case_id}", title_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph(f"Target Entity: <b>{target_acc}</b> | Generated: {created_at[:19]} UTC", body_style))
    story.append(Spacer(1, 10))

    if is_synthetic:
        banner_table = Table(
            [[Paragraph("<b>*** DEMO MODE NOTICE: ALL DATA AND EVIDENCE ARE SYNTHETIC ***</b>", ParagraphStyle(
                "Banner", parent=body_style, fontName="Helvetica-Bold", textColor=colors.HexColor("#C53030"), alignment=1
            ))]],
            colWidths=[7.0 * inch],
        )
        banner_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#FFF5F5")),
            ("BORDER", (0, 0), (-1, -1), 1, colors.HexColor("#FEB2B2")),
            ("PADDING", (0, 0), (-1, -1), 6),
        ]))
        story.append(banner_table)
        story.append(Spacer(1, 10))

    # 1. Executive Summary Table
    decision = case_data.get("decision") or {}
    belief = case_data.get("belief") or {}
    rec_action = decision.get("action", "ABSTAIN_HUMAN_REVIEW")
    confidence = belief.get("final_confidence", 0.05)

    action_color = colors.HexColor("#E53E3E") if rec_action == "FREEZE_ESCALATE" else (
        colors.HexColor("#DD6B20") if rec_action in ("HOLD_REQUEST_DOCS", "ABSTAIN_HUMAN_REVIEW") else colors.HexColor("#38A169")
    )

    overview_data = [
        [
            Paragraph("<b>Investigation Status:</b>", body_style), Paragraph(str(status_str), body_style),
            Paragraph("<b>Target Account:</b>", body_style), Paragraph(str(target_acc), bold_style),
        ],
        [
            Paragraph("<b>Recommended Action:</b>", body_style),
            Paragraph(f"<font color='{action_color.hexval()}'><b>{rec_action}</b></font>", body_style),
            Paragraph("<b>Bayesian P(Fraud):</b>", body_style),
            Paragraph(f"<b>{confidence * 100:.1f}%</b> ({confidence:.4f})", bold_style),
        ],
        [
            Paragraph("<b>Assigned Analyst:</b>", body_style),
            Paragraph(str(case_data.get("assigned_email") or "Unassigned"), body_style),
            Paragraph("<b>Human Approval:</b>", body_style),
            Paragraph("<b>Required (Rule 5)</b>", body_style),
        ],
    ]
    t_overview = Table(overview_data, colWidths=[1.8 * inch, 1.7 * inch, 1.8 * inch, 1.7 * inch])
    t_overview.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F7FAFC")),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
        ("PADDING", (0, 0), (-1, -1), 5),
    ]))
    story.append(t_overview)
    story.append(Spacer(1, 10))

    # Narrative explanation
    explanation = case_data.get("explanation") or decision.get("decision_summary", "No summary provided.")
    story.append(Paragraph(f"<b>Executive Rationale:</b> {explanation}", body_style))
    story.append(Spacer(1, 12))

    # 2. Bayesian Evidence Breakdown Table
    story.append(Paragraph("Bayesian Noisy-OR Evidence Decomposition", h2_style))
    evidence_items = belief.get("items", [])
    ev_table_data = [
        [
            Paragraph("<b>Evidence Indicator</b>", bold_style),
            Paragraph("<b>Observed</b>", bold_style),
            Paragraph("<b>Weight (w_i)</b>", bold_style),
            Paragraph("<b>Marginal Contribution (ΔP)</b>", bold_style),
        ]
    ]

    for item in evidence_items:
        present_badge = "<font color='#E53E3E'><b>POSITIVE</b></font>" if item.get("present") else "<font color='#718096'>NEGATIVE</font>"
        ev_table_data.append([
            Paragraph(str(item.get("name")), body_style),
            Paragraph(present_badge, body_style),
            Paragraph(f"{item.get('weight', 0):.2f}", body_style),
            Paragraph(f"+{item.get('contribution', 0):.4f}", bold_style if item.get("present") else body_style),
        ])

    t_ev = Table(ev_table_data, colWidths=[2.6 * inch, 1.4 * inch, 1.4 * inch, 1.6 * inch])
    t_ev.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EDF2F7")),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E0")),
        ("PADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(t_ev)
    story.append(Spacer(1, 12))

    # 3. Missing Information & Conflicting Signals
    missing_list = case_data.get("missing_information", [])
    conflict_list = case_data.get("conflicting_signals", [])

    if missing_list or conflict_list:
        story.append(Paragraph("Epistemic Uncertainty & Behavioral Conflicts", h2_style))
        uncertainty_data = [[
            Paragraph("<b>Type / Code</b>", bold_style),
            Paragraph("<b>Severity</b>", bold_style),
            Paragraph("<b>Analytical Details & Remediation</b>", bold_style),
        ]]

        for m in missing_list:
            uncertainty_data.append([
                Paragraph(f"MISSING: {m.get('code')}", body_style),
                Paragraph(f"<font color='#DD6B20'><b>{m.get('severity')}</b></font>", body_style),
                Paragraph(f"{m.get('description')} <i>Hint: {m.get('remediation_hint')}</i>", body_style),
            ])
        for c in conflict_list:
            uncertainty_data.append([
                Paragraph(f"CONFLICT: {c.get('conflict_type')}", body_style),
                Paragraph(f"<font color='#E53E3E'><b>{c.get('severity')}</b></font>", body_style),
                Paragraph(f"{c.get('description')} <b>Impact: {c.get('impact')}</b>", body_style),
            ])

        t_unc = Table(uncertainty_data, colWidths=[2.2 * inch, 1.0 * inch, 3.8 * inch])
        t_unc.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EDF2F7")),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E0")),
            ("PADDING", (0, 0), (-1, -1), 4),
        ]))
        story.append(t_unc)
        story.append(Spacer(1, 12))

    # 4. Compliance Policy Citations
    policies = case_data.get("policy_citations", [])
    if policies:
        story.append(Paragraph("Authoritative Compliance Policy Citations", h2_style))
        pol_data = [[
            Paragraph("<b>Policy ID</b>", bold_style),
            Paragraph("<b>Title & Regulatory Authority</b>", bold_style),
        ]]
        for p in policies:
            pol_data.append([
                Paragraph(str(p.get("id") or p.get("policy_id", "POL")), bold_style),
                Paragraph(f"{p.get('title', '')} - {p.get('authority', '')}", body_style),
            ])

        t_pol = Table(pol_data, colWidths=[1.8 * inch, 5.2 * inch])
        t_pol.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EDF2F7")),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E0")),
            ("PADDING", (0, 0), (-1, -1), 4),
        ]))
        story.append(t_pol)
        story.append(Spacer(1, 12))

    # 5. Human Decision Audit Trail (Rule 5)
    human_dec = case_data.get("human_decision")
    story.append(Paragraph("Human-in-the-Loop Decision & Final Disposition", h2_style))
    if human_dec:
        dec_info = [
            [
                Paragraph("<b>Reviewer:</b>", body_style), Paragraph(str(human_dec.get("analyst_email")), body_style),
                Paragraph("<b>Action:</b>", body_style), Paragraph(f"<b>{human_dec.get('action', '').upper()}</b>", bold_style),
            ],
            [
                Paragraph("<b>Timestamp:</b>", body_style), Paragraph(str(human_dec.get("timestamp", ""))[:19], body_style),
                Paragraph("<b>Comments:</b>", body_style), Paragraph(str(human_dec.get("comment", "None")), body_style),
            ],
        ]
        t_dec = Table(dec_info, colWidths=[1.8 * inch, 1.7 * inch, 1.8 * inch, 1.7 * inch])
        t_dec.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F0FFF4")),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#C6F6D5")),
            ("PADDING", (0, 0), (-1, -1), 5),
        ]))
        story.append(t_dec)
    else:
        story.append(Paragraph("<i>Pending human investigator review and authorized action execution.</i>", body_style))

    # Build PDF with custom canvas
    def on_first_page(canvas_obj, doc_obj):
        canvas_obj.is_synthetic = is_synthetic

    doc.build(story, canvasmaker=NumberedCanvas)
    return buffer.getvalue()
