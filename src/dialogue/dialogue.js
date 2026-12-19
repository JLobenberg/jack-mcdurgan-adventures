// Dialogue state machine: which conversation is open, which line, how much text has
// been revealed. Pure (no DOM, no timers): the game loop calls update(dt), key presses
// call advance(). The text box is drawn elsewhere from view().
//
// Conversation format (assets/dialogue/dialogue.json):
//   { "lines": [ "plain text", { "speaker": "Someone Else", "text": "..." }, ... ] }
// Plain strings are spoken by the NPC the player is talking to.
//
// A conversation can instead have `variants` (first one whose `when` holds is played; see
// story/story.js), each with `lines` or a rotating `cycle` of line groups, and an optional
// `set` of story effects applied when the conversation is finished:
//   { "variants": [ { "when": { "met_melvin": false }, "lines": [...], "set": { "met_melvin": true } },
//                   { "cycle": [ ["first visit line"], ["second visit line"] ] } ] }
// The last variant should have no `when`, so something always plays.

export function normalizeLines(conversation, defaultSpeaker = "") {
  if (!conversation || !Array.isArray(conversation.lines) || conversation.lines.length === 0) {
    throw new Error("conversation needs a non-empty lines[] array");
  }
  return conversation.lines.map((l, i) => {
    if (typeof l === "string") return { speaker: defaultSpeaker, text: l };
    if (l && typeof l.text === "string") return { speaker: l.speaker || defaultSpeaker, text: l.text };
    throw new Error(`line ${i} must be a string or { text, speaker? }`);
  });
}

// Splits every line into pages with an injected `paginate(text) -> string[]` (the text box
// knows how wide it is; the dialogue logic does not). Each page then behaves like its own line.
export function expandPages(lines, paginate) {
  if (!paginate) return lines;
  return lines.flatMap((l) => paginate(l.text).map((text) => ({ speaker: l.speaker, text })));
}

// Picks what to play for a conversation: { lines (raw), set } or null if no variant applies.
// `story` is optional; without it only plain `lines` conversations (or an unconditional variant) work.
export function resolveConversation(conv, story, visitCount = 0) {
  if (!conv.variants) return { lines: conv.lines, set: conv.set || null };
  const v = conv.variants.find((x) => !x.when || (story && story.matches(x.when)));
  if (!v) return null;
  const lines = v.cycle ? v.cycle[visitCount % v.cycle.length] : v.lines;
  return { lines, set: v.set || null };
}

export function createDialogue({ conversations = {}, charsPerSecond = 45, paginate = null, story = null } = {}) {
  let onFinish = null;  // story effects to apply when this conversation is completed
  let lines = null;     // normalised lines of the open conversation
  let index = 0;
  let elapsed = 0;      // seconds since the current line started

  const chars = () => [...lines[index].text]; // spread: counts characters, not UTF-16 units
  const revealed = () => (lines ? Math.min(chars().length, Math.floor(elapsed * charsPerSecond)) : 0);
  const complete = () => lines !== null && revealed() >= chars().length;

  const api = {
    // Start a conversation by id. `speaker` names plain-string lines (the NPC's name).
    // Returns false (and opens nothing) if no variant applies right now.
    open(id, speaker = "") {
      const conv = conversations[id];
      if (!conv) throw new Error(`unknown conversation "${id}"`);
      const visits = story ? story.visit(id) : 0;
      const picked = resolveConversation(conv, story, visits);
      if (!picked) return false;
      lines = expandPages(normalizeLines({ lines: picked.lines }, speaker), paginate);
      onFinish = picked.set;
      index = 0;
      elapsed = 0;
      return true;
    },
    close() { lines = null; onFinish = null; index = 0; elapsed = 0; },
    // The interact key. Returns what happened: "idle" | "typed" | "next" | "closed".
    advance() {
      if (!lines) return "idle";
      if (!complete()) { elapsed = chars().length / charsPerSecond + 1; return "typed"; } // show the whole line
      if (index + 1 < lines.length) { index += 1; elapsed = 0; return "next"; }
      const effects = onFinish;
      api.close();
      if (effects && story) story.apply(effects); // only a conversation heard to the end counts
      return "closed";
    },
    update(dt) { if (lines) elapsed += dt; },
    get isOpen() { return lines !== null; },
    // Everything the text box needs to draw, as plain data.
    view() {
      if (!lines) return { open: false };
      const line = lines[index];
      const done = complete();
      return {
        open: true,
        speaker: line.speaker,
        text: chars().slice(0, revealed()).join(""),
        complete: done,
        hasMore: index + 1 < lines.length, // show a "more" arrow when true and complete
        index, total: lines.length
      };
    }
  };
  return api;
}
