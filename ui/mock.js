// Invented data that shows what the platform could look like with other players.
// Nothing here is a real person or a real result. The "Demo data" switch in the header hides all of it.

const HAIKU = "claude-haiku-5-5";
const SONNET = "claude-sonnet-5-6";
const OPUS = "claude-opus-5-6";

/** Best correct attempt per challenge: [model, effort, estimated cost in USD, seconds]. */
export const players = [
  { name: "birdie_bytes", best: { "latest-render": [HAIKU, "low", 0.0017, 5.9], "discount-engine": [HAIKU, "low", 0.0021, 8.1], "plan-under-pressure": [HAIKU, "low", 0.0029, 12.4] } },
  { name: "one_putt", best: { "latest-render": [HAIKU, "low", 0.0019, 6.4], "discount-engine": [HAIKU, "low", 0.0023, 8.8], "plan-under-pressure": [HAIKU, "medium", 0.0038, 16.9] } },
  { name: "tokencaddie", best: { "latest-render": [HAIKU, "low", 0.0022, 7.2], "discount-engine": [HAIKU, "medium", 0.0034, 12.0], "plan-under-pressure": [HAIKU, "low", 0.0033, 14.1] } },
  { name: "terse_tess", best: { "latest-render": [HAIKU, "low", 0.0016, 5.5], "discount-engine": [HAIKU, "low", 0.0027, 9.6], "plan-under-pressure": [HAIKU, "medium", 0.0051, 21.3] } },
  { name: "under_par", best: { "latest-render": [HAIKU, "medium", 0.0031, 10.8], "discount-engine": [HAIKU, "low", 0.0028, 10.2], "plan-under-pressure": [HAIKU, "low", 0.0047, 18.2] } },
  { name: "sandtrap", best: { "latest-render": [HAIKU, "high", 0.0044, 15.7], "discount-engine": [HAIKU, "medium", 0.0041, 14.4], "plan-under-pressure": [HAIKU, "high", 0.0083, 33.0] } },
  { name: "sonnet_eighteen", best: { "latest-render": [SONNET, "low", 0.0312, 6.8], "discount-engine": [SONNET, "low", 0.0358, 9.9], "plan-under-pressure": [SONNET, "low", 0.0641, 22.7] } },
  { name: "bogey_bot", best: { "latest-render": [HAIKU, "low", 0.0025, 8.8], "discount-engine": [HAIKU, "low", 0.0032, 11.7] } },
  { name: "longdrive", best: { "latest-render": [OPUS, "low", 0.0688, 7.1], "plan-under-pressure": [OPUS, "low", 0.0972, 14.6] } },
  { name: "mulligan", best: { "latest-render": [HAIKU, "medium", 0.0036, 12.9] } },
];

/** Share of demo attempts that passed every test. */
export const acceptance = { "latest-render": 91.4, "discount-engine": 78.2, "plan-under-pressure": 63.9 };

export const upcomingChallenges = [
  { title: "Rate limiter replay", difficulty: "medium", acceptance: 58.1 },
  { title: "Merge the calendars", difficulty: "easy", acceptance: 84.7 },
  { title: "Undo, redo, branch", difficulty: "medium", acceptance: 49.3 },
  { title: "Ledger that never lies", difficulty: "hard", acceptance: 27.5 },
  { title: "Tiny regex engine", difficulty: "hard", acceptance: 18.8 },
];
