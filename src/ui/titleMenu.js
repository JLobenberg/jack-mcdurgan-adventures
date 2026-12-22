// Title screen menu logic (pure: no DOM). Screens: "main" (Continue? / public campaigns / Development / Options / How to Play),
// "campaign" (a campaign that has a save: Continue / New Game), "confirm" (starting over would erase that campaign's
// save), "controls" (How to Play) and "options". view() is plain data for the DOM (title layout: the logo on the left
// over the art). `getOptions()` -> { music: bool, fullscreen: bool, display: "auto" | "stretch", vibration: bool } supplies the current settings for the labels.
import { controlsHeading, controlRows } from "./controls.js";

// Explicit launch IDs keep menu placement independent of gameplay flags like
// dungeon and sessionOnly. Register each Development launch here once.
const DEV_GROUPS = [
  { id: "test-campaigns", label: "Test Campaigns", tip: "Try different campaign revisions from oldest to newest.", launches: ["test", "test2", "test3", "test4"] },
  { id: "dungeons", label: "Dungeons", tip: "Test various dungeon concepts and layouts.", launches: [
    "labyrinth", "labyrinth-legacy", "sandbox", "cellar", "root-cellar-v2", "dock",
    "dungeon-crawl", "dungeon-crawl-v2", "dungeon-type-1", "dungeon-type-2", "dungeon-type-3"
  ] },
  { id: "combat", label: "Combat", tip: "Test combat systems.", launches: ["combat", "ranged-aim-test", "brewhand-pilot", "brewhand-fork"] },
  { id: "systems", label: "Quest & Systems", tip: "Test various game systems.", launches: ["taste"] }
];
const REVISION_NOTES = {
  test: "Rotten Woods · Brewery of Doom",
  test2: "Wild Labyrinth · Companions",
  test3: "The Last Round · Tasting Vault",
  test4: "Reworked story · Chapter select"
};
const BACK = { id: "back", label: "Back" };
const SMALL = "The Adventures of";
const FOOTER = "Up / Down  Navigate   \u2022   Enter  Select";

// campaigns: [{ id, label, hasSave }] (each campaign has its own save file); lastId: the campaign played last, which
// the top "Continue" resumes. pick() returns "continue:<id>" | "new:<id>" (no save to lose) | "erase:<id>" (start over, save wiped)
// | "music" / "fullscreen" | null.
export function createTitleMenu({ campaigns = [{ id: "test", label: "Test Campaign", hasSave: false }], lastId = null, slotCampaign = null, test4Chapters = [], getOptions = () => ({ music: true, fullscreen: false }) } = {}) {
  let screen = "main";
  let selected = 0;
  let target = null; // the campaign a confirm / campaign screen is about
  const onOff = (v) => (v ? "On" : "Off");
  const byId = (id) => campaigns.find((c) => c.id === id);
  const campaignItem = c => ({ id: "campaign", label: c.label, campaign: c.id });
  const tools = new Map(campaigns.filter(c => c.development).map(c => [c.id, campaignItem(c)]));
  if (tools.has("test4")) tools.set("test4", { ...tools.get("test4"), id: "test4-chapters" });
  const chapterRows = test4Chapters.filter(c => /^[a-z0-9][a-z0-9_-]*$/.test(c.id) && typeof c.label === "string" && c.label.trim()).map(c => ({id:"test4-chapter", chapter:c.id,label:c.label}));
  if (tools.has("test3")) tools.set("taste", { id: "taste", label: "Tasting Vault · Practice" });
  const folders = DEV_GROUPS.map(({ launches, ...group }) => ({
    ...group, rows: launches.map(key => tools.get(key)).filter(Boolean)
  })).filter(folder => folder.rows.length);
  const folderFor = id => folders.find(folder => folder.id === id);
  const resume = slotCampaign ? null : byId(lastId) && byId(lastId).hasSave ? byId(lastId) : campaigns.find((c) => c.hasSave) || null; // what Continue resumes
  const items = () => {
    if (screen === "development") return [...folders, BACK];
    if (screen === "test4-chapters") return [{id:"campaign",label:"Play Full Campaign",campaign:"test4"},...chapterRows,BACK];
    const folder = folderFor(screen);
    if (folder) return [...folder.rows, BACK];
    if (screen === "confirm") return [{ id: "back", label: "Keep my progress" }, { id: "erase", label: "Erase and start over" }];
    if (screen === "campaign") return [{ id: "continue", label: "Continue" }, { id: "ask-erase", label: "New Game" }, { id: "back", label: "Back" }];
    if (screen === "controls") return [{ id: "back", label: "Back" }];
    if (screen === "options") {
      const o = getOptions();
      return [{ id: "music", label: `Music: ${onOff(o.music)}` }, { id: "fullscreen", label: `Fullscreen: ${onOff(o.fullscreen)}` }, { id: "display", label: `Screen: ${o.display === "stretch" ? "Stretch to fill" : "Auto"}` }, { id: "vibration", label: `Vibration: ${onOff(o.vibration !== false)}` }, { id: "back", label: "Back" }];
    }
    return [...(resume ? [{ id: "continue", label: campaigns.length > 1 ? "Continue · " + (resume.id === "adventure" ? "Adventure" : resume.label) : "Continue", campaign: resume.id }] : []),
      ...campaigns.filter(c => !c.development).map(campaignItem),
      ...(folders.length ? [{ id: "development", label: "Development" }] : []),
      { id: "options", label: "Options" }, { id: "controls", label: "How to Play" }];
  };
  const go = (s, sel) => { screen = s; selected = sel; };
  // Back from an erase prompt returns directly to the chosen test, just
  // like Back from Continue. Only the Development branch needs this trail.
  const trail = [];
  const enter = id => {
    trail.push({ screen, selected });
    go(id, 0);
  };
  const api = {
    move(delta) { const n = items().length; selected = (selected + delta + n) % n; },
    select(i) { if (Number.isInteger(i) && i >= 0 && i < items().length) selected = i; },
    // Confirm the highlighted item (or item i).
    pick(i = selected) {
      api.select(i);
      const item = items()[selected], id = item.id;
      if (id === "campaign") {
        const c = byId(item.campaign);
        if (c.id === slotCampaign) return "slots";
        if (!c.hasSave) return `new:${c.id}`;
        target = c.id;
        const next = c.id !== "test4" && resume?.id === c.id ? "confirm" : "campaign";
        if (c.development) enter(next);
        else go(next, 0);
        return null;
      }
      if (id === "test4-chapters") { enter(id); return null; }
      if (id === "test4-chapter") return "chapter:test4:" + item.chapter;
      if (id === "continue") return `continue:${item.campaign || target}`;
      if (id === "ask-erase") { go("confirm", 0); return null; } // safe choice is pre-selected
      if (id === "erase") return `erase:${target}`;
      if (id === "development" || folderFor(id)) { enter(id); return null; }
      if (id === "back") { api.back(); return null; }
      if (id === "controls") { go("controls", 0); return null; }
      if (id === "options") { go("options", 0); return null; }
      return id;
    },
    back() {
      const parent = trail.pop();
      if (parent) go(parent.screen, parent.selected);
      else if (screen !== "main") go("main", 0);
    },
    view() {
      const label = (byId(target) || {}).label || "";
      const folder = folderFor(screen);
      const base = screen === "main" ? { layout: "left", small: SMALL, big: "Jack\nMcDurgan", heading: "", lines: [], footer: FOOTER }
        : screen === "controls" ? { layout: "center", small: "", big: "How to Play", heading: controlsHeading(), lines: controlRows(), scroll: true }
        : screen === "development" ? { layout: "center", small: SMALL, big: "Development", heading: "", lines: [], scrollItems: true }
        : screen === "test4-chapters" ? { layout:"center",small:"Test Campaigns",big:"Test Campaign 4",heading:"",lines:[],scrollItems:true }
        : folder ? { layout: "center", small: "Development", big: folder.label, heading: "", lines: [], scrollItems: true }
        : screen === "options" ? { layout: "center", small: "", big: "Options", heading: "", lines: [] }
        : screen === "campaign" ? { layout: "center", small: SMALL, big: label, heading: "", lines: [] }
        : { layout: "center", small: SMALL, big: "Jack McDurgan", heading: `Start over? Your saved progress in ${label} will be erased.`, lines: [] };
      const rows=items(), current=rows[selected];
      if (screen === "test-campaigns") base.summaries = rows.map(row => REVISION_NOTES[row.campaign] || "");
      const tip = screen !== "main" ? current.tip :
        current.id === "campaign" && current.campaign === "adventure" ? "Help Jack find a pint in Schnitzelfritz Valley, where the dead walk and the taps run dry." :
        current.id==="campaign" && current.campaign==="smash" ? "Choose a fighter and brave a randomly generated dungeon to rescue brewers or recover lost treasures." :
        current.id==="development" ? "Try test campaigns, explore dungeons and experiment with game mechanics." : null;
      return { screen, ...base, ...(tip && {tip}), items: rows.map((x) => x.label), selected };
    }
  };
  return api;
}
