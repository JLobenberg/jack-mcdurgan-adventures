// Campaigns: each has its own save file (one slot per campaign, see save/save.js). The real campaign will be
// added here later as a second entry with its own start room; nothing else about saving has to change.
import { START_ROOM } from "./rooms.js";

export const CAMPAIGNS = [
  { id: "test", label: "Test Campaign", start: START_ROOM }
];
export const DEFAULT_CAMPAIGN = "test";
export const campaignById = (id) => CAMPAIGNS.find((c) => c.id === id) || null;
