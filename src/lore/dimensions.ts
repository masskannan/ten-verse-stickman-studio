export type UniverseHero = {
  id: number;
  code: string;
  hero: string;
  world: string;
  tragedy: string;
  body: string;
  accent: string;
  skyTop: string;
  skyBot: string;
  floor: string;
  style: "solid" | "ninja" | "hoodie" | "chibi" | "pencil" | "neon" | "suit" | "dj" | "clay" | "anime";
};

export const UNIVERSES: Record<number, UniverseHero> = {
  1:  { id: 1,  code: "DIM-01", hero: "SOLAR",       world: "Aurelia",      tragedy: "Sun core stolen by VOID-00",      body: "#F59E0B", accent: "#FDE047", skyTop: "#0F172A", skyBot: "#1E3A8A", floor: "#020617", style: "solid" },
  2:  { id: 2,  code: "DIM-02", hero: "BLAZE",       world: "Shinobi-X",    tragedy: "Clan dojo burned in rift fire",   body: "#DC2626", accent: "#FCA5A5", skyTop: "#1F090E", skyBot: "#7F1D1D", floor: "#09090B", style: "ninja" },
  3:  { id: 3,  code: "DIM-03", hero: "KAVIN",       world: "Nova-Lab",     tragedy: "Time-gate lab shattered",         body: "#0F172A", accent: "#22D3EE", skyTop: "#E2E8F0", skyBot: "#FFFFFF", floor: "#0F172A", style: "hoodie" },
  4:  { id: 4,  code: "DIM-04", hero: "CHIBI",       world: "Toon-Valley",  tragedy: "Gravity & laughter drained",      body: "#1E293B", accent: "#FB7185", skyTop: "#DBEAFE", skyBot: "#FEF3C7", floor: "#1E293B", style: "chibi" },
  5:  { id: 5,  code: "DIM-05", hero: "PENCIL",      world: "Sketch-Realm", tragedy: "Paper sky torn by Void Eraser",   body: "#1E293B", accent: "#64748B", skyTop: "#FFFFFF", skyBot: "#F1F5F9", floor: "#1E293B", style: "pencil" },
  6:  { id: 6,  code: "DIM-06", hero: "NEON-X",      world: "Cyber-Grid",   tragedy: "City power grid hijacked",        body: "#22D3EE", accent: "#E879F9", skyTop: "#020617", skyBot: "#0F172A", floor: "#06B6D4", style: "neon" },
  7:  { id: 7,  code: "DIM-07", hero: "VIKRAM",      world: "Monopolis",    tragedy: "Time-vaults frozen in space",     body: "#0F172A", accent: "#DC2626", skyTop: "#F8FAFC", skyBot: "#CBD5E1", floor: "#0F172A", style: "suit" },
  8:  { id: 8,  code: "DIM-08", hero: "BEATZ",       world: "Sonic-City",   tragedy: "World silenced by Void pulse",    body: "#F8FAFC", accent: "#14B8A6", skyTop: "#1E1B4B", skyBot: "#312E81", floor: "#09090B", style: "dj" },
  9:  { id: 9,  code: "DIM-09", hero: "CLAY-09",     world: "Clay-Forge",   tragedy: "Mountain citadel cracked",        body: "#E2E8F0", accent: "#94A3B8", skyTop: "#334155", skyBot: "#64748B", floor: "#0F172A", style: "clay" },
  10: { id: 10, code: "DIM-10", hero: "ARUN",        world: "Prime-Earth",  tragedy: "Portal nexus collapsed",          body: "#0F172A", accent: "#38BDF8", skyTop: "#0F172A", skyBot: "#1E40AF", floor: "#020617", style: "anime" },
};
