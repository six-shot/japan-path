import type { Profile } from "./types";

export function professorDraft(profile: Profile, person: string, lab: string, paper: string) {
  const paperLine = paper
    ? `I recently read ${paper} and would like to continue in that direction.`
    : "I have been reading your recent papers and would like to work in a closely related area.";
  return `Subject: Inquiry about joining ${lab} as a ${profile.degree} student (${profile.field})

Dear Professor ${person},

My name is ${profile.name}. I am preparing a ${profile.degree} application in ${profile.field} and hope to join a laboratory in Japan.

${paperLine}

My interests are ${profile.interests}. I am looking for a supervisor for the MEXT university-recommendation route and/or as a research student.

Would you be accepting new international students for 2027 or 2028? If it is convenient, I can send a CV, transcript, and a one-page research plan.

Thank you very much for your time.

Sincerely,
${profile.name}
${profile.email}
${profile.country}
`;
}

export function admissionsDraft(profile: Profile, university: string) {
  return `Subject: Inquiry: international ${profile.degree} admission and MEXT university recommendation — robotics

Dear Admissions Office,

My name is ${profile.name}. I am an international applicant interested in ${profile.degree} study in robotics at ${university}.

Could you please tell me:
1) The next application period for international / English-track graduate admission
2) Whether the school will nominate students for MEXT (university recommendation) for 2027 or 2028
3) Whether I must obtain a supervisor's consent before applying

Thank you very much.

Sincerely,
${profile.name}
${profile.email}
`;
}
