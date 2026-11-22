"""PDF Case Report Endpoint for DETRIX."""

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.api.routes_cases import _get_case_or_404
from app.core.deps import AuthenticatedUser, require_permission
from app.services.report_pdf import generate_case_report_pdf

router = APIRouter(tags=["Case Reports & PDF Dossiers"])


@router.get(
    "/cases/{case_id}/report.pdf",
    summary="Download Formal PDF Case Report Dossier",
    description="Generates and streams a formal compliance investigation report in PDF format with Bayesian breakdown and policy citations.",
)
async def download_case_report_pdf(
    case_id: str,
    current_user: AuthenticatedUser = Depends(require_permission("case:read")),
) -> Response:
    """Compile and return formal PDF case investigation report."""
    case_dict = await _get_case_or_404(case_id)

    try:
        pdf_bytes = generate_case_report_pdf(case_dict)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate PDF report: {exc}",
        )

    filename = f"DETRIX_Investigation_{case_id}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=\"{filename}\"",
            "Cache-Control": "no-cache",
        },
    )
