import contactsJson from "../data/contacts.json";
import programsJson from "../data/programs.json";
import scholarshipsJson from "../data/scholarships.json";
import watchlistJson from "../data/watchlist.json";
import type { Contact, Program, Scholarship, WatchItem } from "./types";

export const scholarships = scholarshipsJson as Scholarship[];
export const programs = programsJson as Program[];
export const contacts = contactsJson as Contact[];
export const watchlist = watchlistJson as WatchItem[];
