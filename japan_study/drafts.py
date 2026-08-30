from __future__ import annotations

from .config import load_profile


def professor_email(professor: str, lab: str, university: str, paper: str = "") -> str:
    profile = load_profile()
    name = profile.get("name") or "[Your name]"
    degree = profile.get("degree_target") or "master's"
    field = profile.get("field") or "robotics"
    interests = profile.get("research_interests") or "robotics"
    school = profile.get("current_school") or "[your university]"
    paper_line = (
        f"I recently read {paper} and would like to continue in that direction.\n\n"
        if paper
        else "I have been reading your recent papers and would like to work in a closely related area.\n\n"
    )
    return f"""Subject: Inquiry about joining {lab} as a {degree} student ({field})

Dear Professor {professor},

My name is {name}. I am preparing a {degree} application in {field} and hope to join a laboratory in Japan.

{paper_line}My interests are {interests}. I am currently at {school}. I am looking for a supervisor for the MEXT university-recommendation route and/or as a research student, then a regular graduate student.

Would you be accepting new international students for 2027 or 2028? If it is convenient, I can send a CV, transcript, and a one-page research plan.

Thank you very much for your time.

Sincerely,
{name}
{profile.get('email') or '[your email]'}
{profile.get('country') or ''}
"""


def admissions_email(office: str, university: str) -> str:
    profile = load_profile()
    name = profile.get("name") or "[Your name]"
    degree = profile.get("degree_target") or "master's"
    return f"""Subject: Inquiry: international {degree} admission and MEXT university recommendation — robotics

Dear {office},

My name is {name}. I am an international applicant interested in {degree} study in robotics at {university}.

Could you please tell me:
1) The next application period for international / English-track graduate admission
2) Whether the school will nominate students for MEXT (university recommendation) for 2027 or 2028
3) Whether I must obtain a supervisor's consent before applying

Thank you very much.

Sincerely,
{name}
{profile.get('email') or '[your email]'}
"""


def scholarship_email(foundation: str) -> str:
    profile = load_profile()
    name = profile.get("name") or "[Your name]"
    return f"""Subject: Inquiry about the next application period

Dear {foundation},

My name is {name}. I am preparing to study robotics in Japan and would like to confirm the next application window, required documents, and whether applicants may apply before receiving a final admission letter.

Thank you for your help.

Sincerely,
{name}
{profile.get('email') or '[your email]'}
"""
