export type Scholarship = {
  id: string;
  name: string;
  kind: string;
  status: string;
  opens: string | null;
  deadline: string | null;
  deadline_note?: string;
  url: string;
  apply_url?: string;
  contact_email?: string;
  covers?: string;
  who?: string;
  notes?: string;
};

export type Program = {
  id: string;
  university: string;
  school: string;
  focus: string;
  english_friendly?: boolean;
  admissions_url?: string;
  faculty_url?: string;
  admissions_email?: string;
  intl_email?: string;
  contact_form?: string;
  notes?: string;
  labs?: { name: string; url: string; note?: string }[];
};

export type Contact = {
  id: string;
  name: string;
  role: string;
  organization: string;
  email: string;
  page?: string;
  notes?: string;
};

export type WatchItem = {
  id: string;
  title: string;
  url: string;
  why?: string;
};

export type Finding = {
  at: string;
  title: string;
  url: string;
  summary: string;
  emails: string[];
  dates: string[];
  signals: string[];
};

export type SentMail = {
  id: string;
  to: string;
  name: string;
  subject: string;
  kind: string;
  sentAt: string;
  replied: boolean;
};

export type Profile = {
  name: string;
  email: string;
  country: string;
  degree: string;
  field: string;
  interests: string;
  school: string;
};
