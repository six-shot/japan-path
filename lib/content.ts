import contactsJson from "../data/contacts.json";
import huntExtraJson from "../data/hunt-extra.json";
import programsJson from "../data/programs.json";
import publicEmailsJson from "../data/public-emails.json";
import recommendersJson from "../data/recommenders.json";
import scholarshipsJson from "../data/scholarships.json";
import watchlistJson from "../data/watchlist.json";
import type { Contact, Program, PublicEmail, Recommender, Scholarship, WatchItem } from "./types";

export const scholarships = scholarshipsJson as Scholarship[];
export const programs = programsJson as Program[];
export const contacts = contactsJson as Contact[];
export const publicEmails = publicEmailsJson as PublicEmail[];
export const recommenders = recommendersJson as Recommender[];
export const watchlist = watchlistJson as WatchItem[];
export const huntExtra = huntExtraJson as WatchItem[];
