// Title screen menu logic (pure: no DOM). Screens: "main" (Continue? / one button per campaign / Options / How to Play),
// "campaign" (a campaign that has a save: Continue / New Game), "confirm" (starting over would erase that campaign's
// save), "controls" (How to Play) and "options". view() is plain data for the DOM (title layout: the logo on the left
// over the art). `getOptions()` -> { music: bool, fullscreen: bool, display: "auto" | "stretch", vibration: bool } supplies the current settings for the labels.
import { controlsHeading, controlRows } from "./controls.js";

const SMALL = "The Adventures of";
const FOOTER = "Up / Down  Navigate   \u2022   Enter  Select";

// campaigns: [{ id, label, hasSave }] (each campaign has its own save file); lastId: the campaign played last, which
// the top "Continue" resumes. pick() returns "continue:<id>" | "new:<id>" (no save to lose) | "erase:<id>" (start over, save wiped)
// | "music" / "fullscreen" | null.
export function createTitleMenu({ campaigns = [{ id: "test", label: "Test Campaign", hasSave: false }], lastId = null, slotCampaign = null, getOptions = () => ({ music: true, fullscreen: false }) } = {}) {
  let screen = "main";
  let selected = 0;
  let target = null; // the campaign a confirm / campaign screen is about
  const onOff = (v) => (v ? "On" : "Off");
  const byId = (id) => campaigns.find((c) => c.id === id);
  const tools = campaigns.filter(c => c.development);
  const dungeons = tools.filter(c => c.dungeon);
  const standalone = tools.filter(c => !c.dungeon);
  const parentOf = c => c?.dungeon ? "dungeons" : "development";
  const campaignItem = c => ({ id: "campaign", label: c.label, campaign: c.id });
  const resume = slotCampaign ? null : byId(lastId) && byId(lastId).hasSave ? byId(lastId) : campaigns.find((c) => c.hasSave) || null; // what Continue resumes
  const items = () => {
    if (screen === "development") return [...standalone.map(campaignItem),
      ...(dungeons.length ? [{id:"dungeons",label:"Test Dungeons"}] : []),
      ...dungeons.filter(c=>c.id==="labyrinth").map(campaignItem),
      ...(byId("test3") ? [{id:"taste",label:"Tasting Vault · Practice"}] : []),
      { id:"back",label:"Back" }];
    if (screen === "dungeons") return [...dungeons.map(campaignItem), {id:"back",label:"Back"}];
    if (screen === "confirm") return [{ id: "back", label: "Keep my progress" }, { id: "erase", label: "Erase and start over" }];
    if (screen === "campaign") return [{ id: "continue", label: "Continue" }, { id: "ask-erase", label: "New Game" }, { id: "back", label: "Back" }];
    if (screen === "controls") return [{ id: "back", label: "Back" }];
    if (screen === "options") {
      const o = getOptions();
      return [{ id: "music", label: `Music: ${onOff(o.music)}` }, { id: "fullscreen", label: `Fullscreen: ${onOff(o.fullscreen)}` }, { id: "display", label: `Screen: ${o.display === "stretch" ? "Stretch to fill" : "Auto"}` }, { id: "vibration", label: `Vibration: ${onOff(o.vibration !== false)}` }, { id: "back", label: "Back" }];
    }
    return [...(resume ? [{ id: "continue", label: campaigns.length > 1 ? "Continue · " + (resume.id === "adventure" ? "Adventure" : resume.label) : "Continue", campaign: resume.id }] : []),
      ...campaigns.filter(c => !c.development).map(campaignItem),
      ...(tools.length ? [{ id: "development", label: "Development" }] : []),
      { id: "options", label: "Options" }, { id: "controls", label: "How to Play" }];
  };
  const go = (s, sel) => { screen = s; selected = sel; };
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
        go(resume && resume.id === c.id ? "confirm" : "campaign", 0); // the resumed campaign: Continue is already on top, so go straight to the question
        return null;
      }
      if (id === "continue") return `continue:${item.campaign || target}`;
      if (id === "ask-erase") { go("confirm", 0); return null; } // safe choice is pre-selected
      if (id === "erase") return `erase:${target}`;
      if (id === "development") { go("development", 0); return null; }
      if (id === "dungeons") { go("dungeons",0); return null; }
      if (id === "back") { api.back(); return null; }
      if (id === "controls") { go("controls", 0); return null; }
      if (id === "options") { go("options", 0); return null; }
      return id;
    },
    back() {
      if (["campaign","confirm"].includes(screen) && byId(target)?.development) {
        const parent=parentOf(byId(target));
        go(parent,(parent==="dungeons"?dungeons:standalone).findIndex(c=>c.id===target));
      } else if (screen === "dungeons") go("development",standalone.length);
      else if (screen !== "main") go("main", 0);
    },
    view() {
      const label = (byId(target) || {}).label || "";
      const base = screen === "main" ? { layout: "left", small: SMALL, big: "Jack\nMcDurgan", heading: "", lines: [], footer: FOOTER }
        : screen === "controls" ? { layout: "center", small: "", big: "How to Play", heading: controlsHeading(), lines: controlRows(), scroll: true }
        : screen === "development" ? { layout: "center", small: SMALL, big: "Development", heading: "", lines: [], scrollItems:true }
        : screen === "dungeons" ? {layout:"center",small:"Development",big:"Test Dungeons",heading:"",lines:[],scrollItems:true}
        : screen === "options" ? { layout: "center", small: "", big: "Options", heading: "", lines: [] }
        : screen === "campaign" ? { layout: "center", small: SMALL, big: label, heading: "", lines: [] }
        : { layout: "center", small: SMALL, big: "Jack McDurgan", heading: `Start over? Your saved progress in ${label} will be erased.`, lines: [] };
      return { screen, ...base, items: items().map((x) => x.label), selected };
    }
  };
  return api;
}
