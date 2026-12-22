// Fork the verified route snapshots, never a player's Test 4 save.
import { chapters as comparison } from "../test4Chapters.js";

export const chapters = structuredClone(comparison);
for (const {save} of Object.values(chapters)) {
  const f = save.story.flags;
  save.story.visits = {};
  for (const k of Object.keys(f)) if (/^(line_|co_tc4_|pie_banter)/.test(k)) delete f[k];
  if (f.co_route) Object.assign(f, {t5_fields:true,t5_flock:true,t5_leaf:5,t5_search:true});
  if (f.visited_underworks) f.t5_package_declined = true;
  if (f.uw_complete) Object.assign(f, {t5_joint:true,t5_shared_half:true,t5_lift_seen_once:true,t5_examined:true,t5_plan:true});
  if (f.co_supper) Object.assign(f, {t5_received:true,t5_suspended:true,t5_withdrawn:true,t5_register_seen:true});
  if (save.room === "dry_tap") f.t5_visit = 1;
}
