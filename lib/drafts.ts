import type { Profile } from "./types";

export function professorDraft(profile: Profile, person: string, lab: string, paper: string, extra = "") {
  const paperLine = paper
    ? `I recently read ${paper}. That work is why I am writing to ${lab}.`
    : `I have been reading the recent work from ${lab} on humanoids, robot learning, and manipulation. That is the direction I want for my master's.`;
  const extraLine = extra ? `\n${extra}\n` : "";
  return `Subject: Prospective master's student — ${lab} / MEXT university recommendation (${profile.name})

Dear Professor ${person},

My name is ${profile.name}. I am from ${profile.country} and I am preparing a funded ${profile.degree} in ${profile.field} in Japan.

${paperLine}

My research interests are ${profile.interests}. I want to join ${lab} as a research student first if needed, then apply for the MEXT university-recommendation scholarship through your university for 2027 or 2028.
${extraLine}
I would be grateful to know:
1) Whether you are accepting new international students for 2027 or 2028
2) Whether I may send a CV, transcript, and a one-page research plan
3) Whether your school nominates students for MEXT university recommendation

I will not send attachments unless you ask. Thank you very much for your time.

Sincerely,
${profile.name}
${profile.email}
${profile.country}
`;
}

export function professorColdMessage(profile: Profile, person: string, lab: string, paper: string) {
  const paperBit = paper ? ` I read ${paper}.` : "";
  return `Subject: Inquiry from ${profile.name} — joining ${lab} (master's / MEXT)

Dear Professor ${person},

I hope this message finds you well. My name is ${profile.name}, from ${profile.country}. I want to pursue a master's in robotics in Japan, focused on humanoid robots, robot learning, and manipulation.${paperBit}

I am writing to ask if ${lab} may accept an international student for 2027 or 2028, and if I may send my CV and a short research plan. My planned route is MEXT university recommendation (research student first if that is the usual path).

Thank you very much.

${profile.name}
${profile.email}
`;
}

export function admissionsDraft(profile: Profile, university: string) {
  return `Subject: Inquiry: international ${profile.degree} admission and MEXT university recommendation — robotics

Dear Admissions Office,

My name is ${profile.name}. I am an international applicant from ${profile.country} interested in ${profile.degree} study in robotics at ${university}.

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
