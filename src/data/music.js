// The title theme is independent of the room selected by Continue.
export const TITLE_MUSIC = "quiet-morning-in-schnitzlefritz";

const roads = "winding-roads-of-fallvalley";
const valley = "rambling-through-schnitzelfritz-valley-take-1";
const valley2 = "rambling-through-schnitzelfritz-valley-take-2";
const woods = "a-shortcut-through-the-sillywood-take-1";
const woods2 = "a-shortcut-through-the-sillywood-take-2";
const hills = "beyond-the-burping-hills-take-1";
const hills2 = "beyond-the-burping-hills-take-2";
const entrance = "mr-farty-pants-magnificent-entrance-take-1";
const entrance2 = "mr-farty-pants-magnificent-entrance-take-2";

export const PUB_MUSIC = entrance2;

// Separate takes across the wraparound too. Both hubs get the full catalogue.
export const playlists = {
  clearing: [roads, entrance, valley2, woods, hills2, entrance2, valley, hills, woods2],
  valley: [valley, roads, hills, woods2, entrance2, valley2, woods, hills2, entrance],
  woods: [woods, roads, woods2, hills],
  brewery: [hills2, entrance, hills, entrance2]
};
