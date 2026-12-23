// Explicit Development launch only. The current Adventure edition shares the
// room and story book, but must keep its original fourteen-line pub.
export function needsC01(campaign, room, story) {
  return campaign === "test5" && room.test5 === true && room.id === "wild_halls" && !story.get("co_pint");
}

export const openingLines = [
  ["Publican", "Ah, here's Himself. Have ye no home to go to, Jack?"],
  ["Jack", "Sure, I'm practically at home here. When I get a pub of me own, the fire'll be opposite the door. You'll see it from the road."],
  ["Publican", "Jack, there's a fair difference between running a pub and keeping one in business. You've a rare talent for the latter."],
  ["Jack", "OHOHOHO! And sure, who better to learn the trade from?"],
  ["Publican", "The other side of the counter, for a start."],
  ["Publican", "And that barrel you saw two fellas sneaking round the back the other night? I'd rather you didn't tell the whole town."],
  ["Jack", "Ah, only the snug. And a fella waiting for the bus. You should've seen the knot on it. One pull and the whole load came free!"],
  ["Stranger", "Jack McDurgan, is it? I'm told there's no finer judge of a pint in the county."],
  ["Publican", "He's certainly run up the finest tab."],
  ["Jack", "OHOHOHO! Years of dedicated research, my good man."],
  ["Publican", "Hold on. That didn't come out of my tap."],
  ["Stranger", "A sample from a private cask. Just the thing for a man opening his own pub. Though perhaps even you might find it a little strong."],
  ["Jack", "Too strong? For Jack McDurgan? Give it here, man!"],
  ["Stranger", "I trust you'll enjoy the journey."],
  ["Jack", "The journey? OHOHO! There's not a man alive could drink Jack McDurgan under the—"]
];

export const scriptVersion = 2;
// Resume at an equivalent exchange, never at an offset into rewritten text.
// The horse boast no longer exists. Rejoin at the stranger's introduction.
const fromOriginal = [0,1,1,5,5,5,6,6,7,7,7,11,12,14];
export function migrateC01(story) {
  const beat = story.get("t5_beat"), version = story.get("t5_c01_version");
  if (version === scriptVersion && Number.isInteger(beat) && openingLines[beat]) return false;
  const mapped = !version || version === 1 ? fromOriginal[beat] : undefined;
  story.apply({t5_c01_version:scriptVersion,t5_beat:mapped ?? 0,t5_page:0,t5_read:0});
  return true;
}

// Milliseconds on the current spoken beat. Early confirmation is latched
// until an action completes. No page turn restarts an animation.
const holds = [1200,2780,740,550,1950,450,1900,1600,450,1050,450,0,3390,500,3450];
const cues = {1:[1830,"thud"], 4:[1580,"clink"], 12:[1890,"clink"], 14:[3100,"thud"]};
export function createC01({view, sound, onEnd}) {
  let beat = null, ms = 0, confirmed = false, restoring = false;
  const paint = () => view.paint(beat, ms);
  return {
    start(i, resuming) {
      beat = i;
      ms = 0;
      confirmed = false;
      restoring = resuming;
      paint();
    },
    confirm() { confirmed = true; },
    get ready() { return ms >= holds[beat]; },
    update(dt) {
      if (beat === null) return false;
      // Keep the room warm while reading the final boast. The player's
      // last advance releases the fall, including on a paginated line.
      if (beat === 14 && !confirmed) return false;
      const prev = ms;
      ms = Math.min(holds[beat], ms + dt*1000);
      const cue = cues[beat];
      if (cue && prev < cue[0] && ms >= cue[0] && (!restoring || beat === 14)) sound(cue[1]);
      if (prev !== ms) paint();
      return confirmed && this.ready;
    },
    end() {
      if (beat === null) return;
      beat = null;
      view.close();
      view = null;
      onEnd();
    }
  };
}
