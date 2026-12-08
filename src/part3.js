// PART 3 – Final Arrangements: the Magic Doors. Replies come through the doors as cards (no guests yet: they come to
// the party), the plan's letters open to show the numbers, and every right answer puts its things around the party
// table, where they stay until the party. m = 6 and d = 4 from the replies on (the dialogue sheet, Dec 2026).
import { qbox, valPills, host, trio, solo, award, afterTitle, setFocus, setFore, gsap, el, img, ui, world, wait, sfx, say, card, popup, playFx, checklist, checkCur, checkDone, pointHand, onTap, closeBubble, farLayer, camRest, camTo, camPt, spotOn, spotOff, toStage, lightPool, lock, W, markRight, markWrong, uiIn, uiOut, colorMD } from "./engine.js";
import { setAnswer } from "./qa.js";
import { maya, cheer, idleWatch, planScroll, garland } from "./common.js";
import { show } from "./part2.js";

// door centres in far-layer coordinates (layer is 2000 wide, offset -200)
const DOORS = [[524, 423], [934, 423], [1326, 423]];
const DOOR_D = 226;
/** where someone coming through each door appears on the stage */
export const DOOR_XY = DOORS.map(([x, y]) => ({ x: x - 200, y: y + 50 }));
// The dialogue sheet (Dec 2026): m = 6 and d = 4 for every question (the "two friends said no" question and the later
// knock are gone). line: the speaker's question, read from the card (title + the plan bar). tap: who says "Tap m to
// see the number!"; askBy: who says the board's question (none for the first one). Each hint is [said, shown]: the
// bubble shows the short working ("m = 6", "6 + 1 = ?"); "" = said only. right: the praise's own words after it
const Q = [
  { name: "Chairs", title: "Total number of chairs", plan: ["m", "+", "1"], who: "maya", line: "Chairs, one chair each for monsters and one chair for Neel. How many chairs do we need?", tap: "maya", prep: "chairs", icon: "pr_chair", ask: "How many chairs?", opts: [7, 6, 16], ans: 7,
    work: "6 + 1 = 7", inact: "Work out 6 + 1.",
    h1: ["Oh no! Put 6 in place of m and add 1.", "m = 6"], h2: ["Try again. Add 6 and 1.", "6 + 1 = ?"],
    w3: ["Let's see the answer together. Put 6 in place of m: 6 + 1 = 7. So Neel needs 7 chairs.", "m = 6\nm + 1 = 6 + 1 = 7"],
    pop: "Neel needs 7 chairs.", cue: "neel:yes", right: "We will need 7 chairs!" },
  { name: "Sweets", title: "Total number of sweets", plan: ["3", "m", "+", "5"], who: "agni", line: "Sweets, 3 sweets for each monster and 5 sweets for me. How many sweets?", tap: "agni", askBy: "agni", prep: "sweets", icon: "pr_sweet", ask: "How many sweets?", opts: [18, 41, 23], ans: 23,
    work: "3 × 6 + 5 = 18 + 5 = 23", inact: "3 × 6 is 18. Then add 5.",
    h1: ["Oh no! Put 6 in place of m. Multiply 3 and 6 and add 5 to the answer.", "m = 6\n3m = 3 × 6"], h2: ["Try again. Multiply 3 and 6 first. That is 18. Add 5 to 18.", "(3 × 6) + 5 = ?"],
    w3: ["Let's see the answer together. 3m means 3 × m. Put 6 in place of m: 3 × 6 = 18. Then add Agni's 5 sweets: 18 + 5 = 23 sweets. 3m does not mean 36.", "3m = 3 × m\nPut 6 in place of m: 3 × 6 = 18\n18 + 5 = 23"],
    pop: "Neel needs 23 sweets.", cue: "neel:super", right: "We need 23 sweets!", rule: ["Correct! 3m means 3 × m not 36.", "3m = 3 × m<br>3m ≠ 36"] },
  { name: "Balloons", title: "Total number of balloons", plan: ["2", "m", "−", "3"], who: "neel", line: "Balloons, 2 balloons for each monster friend, but 3 balloons burst. m is 6. How many balloons are left?", tap: "neel", askBy: "neel", prep: "balloons", icon: "pr_balloon", ask: "How many balloons?", opts: [15, 9, 6], ans: 9,
    work: "2 × 6 − 3 = 12 − 3 = 9", inact: "2 × 6 is 12. Then take away 3.",
    h1: ["Oh no! Put 6 in place of m. 2m means 2 multiply by m.", "m = 6\n2m = 2 × m = 2 × 6"], h2: ["Try again. Multiply 2 by 6 and subtract 3 from the answer.", "2m = 2 × 6 = 12\n2m − 3 = 12 − 3 = ?"],
    w3: ["Let's see the answer together. The answer is 9. 2m is 2 × 6 = 12. Then take away the 3 burst balloons: 12 − 3 = 9 balloons.", "2m = 2 × m\nPut 6 in place of m: 2 × 6 = 12\n12 − 3 = 9"],
    pop: "Neel has 9 balloons.", cue: "agni:great", right: "Neel has 9 balloons!" },
  { name: "Friends in all", title: "Total number of friends", plan: ["m", "+", "d"], who: "agni", line: "And 4 of my dragon friends are coming, so d is 4! Friends in all = m + d. How many friends are coming in all?", tap: "agni", askBy: "maya", arrive: { d: 4 }, prep: "friends", icon: "gu_dragon_teal", ask: "How many friends in all?", opts: [10, 24, 2], ans: 10,
    work: "6 + 4 = 10", inact: "Work out 6 + 4.",
    h1: ["Oh no! Put 6 in place of m and 4 in place of d.", "m = 6\nd = 4"], h2: ["Try again! 6 monster friends and 4 dragon friends: Add 6 + 4.", "m + d = 6 + 4 = ?"],
    w3: ["Let's see the answer together. Put 6 in place of m and 4 in place of d: 6 + 4 = 10 friends in all.", "m = 6 and d = 4\nm + d = 6 + 4 = 10"],
    pop: "There are 10 friends in all.", cue: "neel:well", right: "There are 10 friends altogether!" },
  { name: "Plates", title: "Total number of plates", plan: ["m", "+", "d", "+", "1"], who: "maya", line: "Let's find out the number of plates. One for each monster and one for each dragon and one for me. How many plates?", tap: "maya", askBy: "maya", prep: "plates", icon: "pr_plate", ask: "How many plates?", opts: [10, 25, 11], ans: 11,
    work: "6 + 4 + 1 = 11", inact: "Don't forget my extra plate.",
    h1: ["Oh oh! Put 6 in place of m and 4 in place of d. 6 + 4 is 10.", "m = 6\nd = 4"], h2: ["Try again. Add 6, 4 and 1.", "6 + 4 + 1 = ?"],
    w3: ["Let's see the answer together. Put 6 in place of m and 4 in place of d: 6 + 4 + 1 = 11 plates.", "m = 6\nd = 4\nm + d + 1 = 6 + 4 + 1 = 11"],
    pop: "Neel needs 11 plates.", cue: "neel:yes", right: "We need 11 plates!" },
  { name: "Cushions", title: "Total number of cushions", plan: ["m", "+", "2", "d"], who: "agni", line: "Cushions, one for each monster and 2 for each dragon. How many cushions?", tap: "agni", askBy: "agni", prep: "cushions", icon: "pr_cushion", ask: "How many cushions?", opts: [14, 10, 16], ans: 14,
    work: "6 + 2 × 4 = 6 + 8 = 14", inact: "2 × 4 is 8. Then add 6.",
    h1: ["Oops! Try again. Put 6 in place of m and 4 in place of d.", "m = 6\nd = 4"], h2: ["Not yet. Try again. Apply the BODMAS rule. Multiply 2 by 4 and then add 6.", "6 + 2 × 4 = ?"],
    w3: ["Let's see the answer together. Put 6 in place of m and 4 in place of d. 2d is 2 × 4 = 8. Add m: 6 + 8 = 14 cushions.", "m = 6\nd = 4\nm + 2d = 6 + (2 × 4)\n= 6 + 8 = 14"],
    pop: "Neel needs 14 cushions.", cue: "neel:great", right: "We will have 14 cushions!" },
  { name: "Laddoos", title: "Total number of laddoos", plan: ["3", "m", "+", "2", "d"], who: "agni", line: "Laddoos, 3 for each monster and 2 for each dragon. How many laddoos?", tap: "agni", askBy: "agni", prep: "laddoos", icon: "pr_laddoo", ask: "How many laddoos?", opts: [20, 16, 26], ans: 26,
    work: "3 × 6 + 2 × 4 = 18 + 8 = 26", inact: "Add 18 and 8.",
    h1: ["Oh no! Put 6 in place of m and 4 in place of d.", "m = 6\nd = 4"], h2: ["Try again. Multiply first: 3 and 6, and 2 and 4. Then add.", "(3 × 6) + (2 × 4) = ?"],
    w3: ["Let's check the answer together. 3m is 3 × 6 = 18. 2d is 2 × 4 = 8. Now add 18 and 8 = 26 laddoos.", "3m = 3 × 6 = 18\n2d = 2 × 4 = 8\n18 + 8 = 26"],
    pop: "Neel needs 26 laddoos.", cue: "neel:well", right: "We will get 26 laddoos!" },
];
const ITEM = { chairs: "Chairs", sweets: "Sweets", balloons: "Balloons", friends: "Friends in all", plates: "Plates", cushions: "Cushions", laddoos: "Laddoos" };
// the plan for each thing on the table: when m or d changes, the table is worked out again from it
const FORM = { chairs: (v) => v.m + 1, sweets: (v) => 3 * v.m + 5, balloons: (v) => 2 * v.m - 3, plates: (v) => v.m + v.d + 1, cushions: (v) => v.m + 2 * v.d, laddoos: (v) => 3 * v.m + 2 * v.d };

let doors = [], vals = { m: 0, d: 0 }, uses = "m", valBox, bar, table, tg, back, front, QB, scroll, rsvp, numbered = false;
const groups = {}; // what is on the table now: kind -> { n, els, tag }
// the party table (tools/blender/table.py): rendered at the hall floor's own angle and standing on the floor's magic
// circle. The art is 961 px wide; the table itself is 822 px of it, from x 51, and 281 px tall from the top
const TB = { cx: 760, foot: 725, w: 700 }, TK = TB.w / 822, TX = TB.cx;
const TOP = TB.foot - 281 * TK;         // back edge of the tabletop
const TOP_FRONT = TOP + 34;             // front edge (the gold piping)
const BIG = { s: 1.3, dx: 60 };         // the table group while the level is played (buildTable)
let big = false;
// each question is worked out on a big board over the hall (Draft 4): the plan with its seals at the top, the answer
// gems under it. It clears the speaker's bubble (left), the replies (top left) and the plan tab (top right)
const BOARD = { x: 610, y: 150, w: 970, h: 690 };
const PICK = { cx: BOARD.x + BOARD.w / 2, top: BOARD.y + BOARD.h - 230, gap: 200 };
const CARD_ART = { m: ["gu_monster_green", "gu_monster_pink"], d: ["gu_dragon_teal", "gu_dragon_red"] }; // no blue monster: it looks like Neel

// ---------- the party table: each kind of thing has its own place, with a small count tag beside it ----------
const ICON = { chairs: "pr_chair", sweets: "pr_sweet", balloons: "pr_balloon", plates: "pr_plate", cushions: "pr_cushion", laddoos: "pr_laddoo" };
// the three round doors on the back wall (stage x, from far-layer x - 200): the friends' replies come through them,
// so nothing tall and no count tag may stand in front of them. The things on the tabletop go in the wall between doors
const GAP = { L: 529, R: 930 };       // the wall between door 1 and 2, and between door 2 and 3
const CLOTH = TOP_FRONT + 46;         // count tags for the tabletop sit on the tablecloth, under their things
/** where n things of a kind go: items {x: centre, y: bottom, w, h, under: behind the table, flip, hue, bowl}, and
 *  where their count tag sits. Chairs: one at each end of the table and the rest behind it (their backs show over the
 *  tabletop); sweets and laddoos in bowls in the gaps between the doors, low stacks of plates in the middle; balloons
 *  float high at the two ends of the garland, above the doors; cushions on the floor at the front right */
function layout(kind, n) {
  const it = [];
  let tag = { x: TX, y: CLOTH };
  if (kind === "chairs") {
    // chairs stand on the floor at the table's own scale (the table is about 200 px tall from floor to top): the end
    // ones on the floor halfway back, beside the table ends; the ones behind stand behind it, so the tabletop hides their
    // seats and only the backrests show above it, smaller because they are further away
    const ends = Math.min(2, n), k = n - ends, cx = TX - 30;
    const step = k > 1 ? Math.min(100, 560 / (k - 1)) : 0;
    if (ends > 0) it.push({ x: TX - 392, y: TB.foot - 24, w: 127, h: 190 });               // the left end, facing the table
    if (ends > 1) it.push({ x: TX + 392, y: TB.foot - 24, w: 127, h: 190, flip: true });   // the right end
    for (let i = 0; i < k; i++) it.push({ x: cx - ((k - 1) * step) / 2 + i * step, y: TOP + 95, w: 100, h: 150, under: true });
  }
  if (kind === "plates") {
    // low stacks (3 at most) in the middle of the table, so the middle door stays in view above them
    const stacks = Math.ceil(n / 3), gap = 58, tall = Math.ceil(n / stacks);
    for (let i = 0; i < n; i++) { const st = i % stacks, h = Math.floor(i / stacks); it.push({ x: TX - 26 - ((stacks - 1) * gap) / 2 + st * gap, y: TOP_FRONT - 4 - h * 6, w: 62, h: 38 }); }
    tag = { x: TX - 26, y: CLOTH };
  }
  if (kind === "sweets" || kind === "laddoos") {
    // a heap in a gold bowl, in the wall between two doors: the bowl holds them all, the heap shows a handful
    const L = kind === "sweets", bx = L ? GAP.L : GAP.R, by = TOP_FRONT - 4;
    it.push({ x: bx, y: by, w: 130, h: 65, bowl: true });
    const rows = [5, 4, 3, 2, 1], w = L ? 34 : 32, h = L ? 28 : 32;
    let left = Math.min(n, 15);
    rows.forEach((c, r) => { const k = Math.min(c, left); left -= k; for (let j = 0; j < k; j++) it.push({ x: bx - ((k - 1) * w * 0.78) / 2 + j * w * 0.78, y: by - 46 - r * h * 0.5, w, h }); });
    tag = { x: bx, y: CLOTH };
  }
  if (kind === "cushions") {
    // two neat piles on the floor at the front right corner of the table
    const a = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) { const L = i < a, k = L ? i : i - a; it.push({ x: TX + (L ? 282 : 342), y: TB.foot + 45 - k * 13, w: 58, h: 39 }); }
    tag = { x: TX + 252, y: TB.foot + 45 - 39 - (a - 1) * 13 - 26 };
  }
  if (kind === "balloons") {
    // two bunches floating high at the ends of the garland, above the doors
    const a = Math.ceil(n / 2);
    // (the bigger table of the questions lifts them with it: there they hang lower, over the back chairs, clear of the
    // cards, the bar and the bowls)
    const [bl, br, by] = big ? [650, 990, 428] : [488, 1080, 300];
    for (let i = 0; i < n; i++) { const L = i < a, k = L ? i : i - a, g = L ? a : n - a; it.push({ x: (L ? bl : br) + (k - (g - 1) / 2) * 18, y: by - (k % 2) * 22, w: 47, h: 78, hue: (i * 47) % 360 }); }
    tag = { x: 1166, y: 262 };
  }
  return { it, tag };
}
function thing(kind, o) {
  const e = img(o.bowl ? "pr_bowl" : ICON[kind], o.under ? back : front, { left: o.x - o.w / 2, top: o.y - o.h, width: o.w, height: o.h, objectFit: "contain" });
  if (o.flip) e.style.transform = "scaleX(-1)";
  if (o.hue != null) e.style.filter = `hue-rotate(${o.hue}deg) saturate(2.4)`;
  return e;
}
function countUp(t, a, b, dur) {
  const c = { v: a };
  return gsap.to(c, { v: b, duration: dur, ease: "power1.out", onUpdate: () => (t.textContent = Math.round(c.v)), onComplete: () => { sfx("pop"); gsap.fromTo(t, { scale: 1.35 }, { scale: 1, duration: 0.35, ease: "back.out(3)" }); } });
}
/** put n things of a kind at the table. from: they fly in from the answer panel and land with a bounce, and the
 *  count tag counts up. tag: false for the party (no numbers on the party table) */
function place(kind, n, from, tag = false) {
  const { it, tag: at } = layout(kind, n), els = [];
  it.forEach((o, i) => {
    const e = thing(kind, o);
    if (from) gsap.from(e, o.bowl ? { opacity: 0, scale: 0.6, duration: 0.3 } : { left: from.x, top: from.y - 60, opacity: 0, duration: 0.5, delay: 0.1 + Math.min(i * 0.035, 0.6), ease: "bounce.out" });
    els.push(e);
  });
  let t = null;
  if (tag) {
    t = el("div", "ctag", front, { left: at.x, top: at.y }, from ? "0" : String(n));
    if (from) { gsap.from(t, { scale: 0, duration: 0.3, ease: "back.out(3)" }); countUp(t, 0, n, Math.min(1, 0.3 + n * 0.03)).delay(0.2); }
  }
  return { n, els, tag: t };
}
/** the things on the table show only while they are talked about: their own question; the party shows them all. Between questions the table is bare, so the hall stays uncluttered */
function hideGroups(now = false) {
  for (const k in groups) { const g = groups[k]; if (g.hidden) continue; g.hidden = true; now ? gsap.set(g.els, { autoAlpha: 0 }) : gsap.to(g.els, { autoAlpha: 0, duration: 0.5 }); }
}
function buildTable(party = false) {
  const L = farLayer();
  doors = DOORS.map(([x, y]) => {
    const d = img("p3_door_closed", L, { left: x - DOOR_D / 2, top: y - DOOR_D / 2, width: DOOR_D, height: DOOR_D });
    d.style.filter = "brightness(.55) saturate(.8)";
    d.dataset.x = x - 200; d.dataset.y = y;
    return d;
  });
  // the hall's lanterns flicker (glows over the painted lanterns, on the same layer so they move with it)
  for (const [x, y] of [[300, 360], [720, 378], [1155, 380], [1745, 372]]) el("div", "flicker", L, { left: x - 80, top: y - 80, width: 160, height: 160 });
  // the garland over the table is a party thing: it is hung (all lit) for the party only, never during the questions
  if (party) garland(world, TX - 340, 196, 680).light(1);
  // the table and everything on it are one group, laid out at the table's own scale (layout()). While the level is
  // played the group is 30% bigger, grown from the table's feet and nudged right, clear of the speaker; the party
  // keeps it at 1 (its guests stand around it). A knock slides the whole group away (knockDoor)
  tg = el("div", "abs", world, { left: 0, top: 0, width: 1, height: 1 });
  big = !party;
  if (!party) gsap.set(tg, { x: BIG.dx, scale: BIG.s, transformOrigin: `${TX}px ${TB.foot}px` });
  back = el("div", "abs", tg, { left: 0, top: 0, width: 1, height: 1 });
  table = img("pr_party_table_3d", tg, { left: TX - (51 + 411) * TK, top: TOP - TK, width: 961 * TK });
  lightPool(TX, TB.foot - 40, 1400, 360, tg);
  front = el("div", "abs", tg, { left: 0, top: 0, width: 1, height: 1 });
  for (const k in groups) delete groups[k];
}
/** the finished table for the party: what the plan gives for the friends who came (m = 6, d = 4), no count tags */
export function partyTable() {
  buildTable(true);
  for (const k in FORM) groups[k] = place(k, FORM[k]({ m: 6, d: 4 }), null, false);
}
/** Part 3's cards and helpers step away for the party; the table and what is on it stay */
export function partyClear() { [...ui.children].forEach((c) => { if (c.id !== "bubble") c.remove(); }); }

// ---------- reply cards: the friends answer through the doors ----------
function buildRsvp() {
  rsvp = el("div", "rsvp", ui, { left: 16, top: 14, width: 404 }, `<h3>Replies</h3><div class="grp m"><div class="gl">Monster friends: <b>0</b></div><div class="cards yes"></div><div class="cards no"></div></div><div class="grp d"><div class="gl">Dragon friends: <b>0</b></div><div class="cards yes"></div></div>`);
  gsap.set(rsvp, { autoAlpha: 0 });
}
function countCards() {
  for (const k of ["m", "d"]) {
    const g = rsvp.querySelector(".grp." + k), n = g.querySelectorAll(".cards.yes .rc:not(.out)").length;
    g.querySelector(".gl b").textContent = n;
    g.style.display = n || g.querySelector(".cards.no")?.childElementCount ? "" : "none";
  }
}
/** once the friends have been counted, every Yes card keeps a number: 1, 2, 3 … with no gaps */
function renumber() {
  [...rsvp.querySelectorAll(".cards.yes .rc:not(.out)")].forEach((c, i) => { (c.querySelector(".num") || el("i", "num", c)).textContent = String(i + 1); });
}
/** a reply card flies from the door into its place on the board. kind: "m" | "d" yes, or "no" (a monster who can't come) */
function rsvpCard(kind, from, i) {
  const g = rsvp.querySelector(".grp." + (kind === "d" ? "d" : "m"));
  const list = g.querySelector(kind === "no" ? ".cards.no" : ".cards.yes");
  const n = list.childElementCount;
  const art = kind === "no" ? "gu_monster_sad" : CARD_ART[kind][n % 2];
  const c = el("div", "rc " + (kind === "no" ? "sorry" : "yes"), list, {}, `<img src="assets/${art}.webp"><span>${kind === "no" ? "Sorry, I can't come" : "Yes!"}</span>`);
  gsap.set(rsvp, { autoAlpha: 1 });
  countCards();
  if (numbered && kind !== "no") renumber(); // a friend who says yes after the count gets the next number
  const r = c.getBoundingClientRect(), p = toStage({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
  gsap.from(c, { x: from.x - p.x, y: from.y - p.y, scale: 0.3, rotation: (i % 2 ? 1 : -1) * 25, duration: 0.55, ease: "power2.out" });
  sfx("pop");
  return c;
}
function drawVals() { valPills(valBox, vals, uses); gsap.set(valBox, { autoAlpha: 1 }); }
/** while a question is not about the replies, the board shows only its counts ("Monster friends: 6") */
function repliesMini(on) {
  if (!rsvp || rsvp.classList.contains("mini") === on) return;
  rsvp.classList.toggle("mini", on);
  gsap.fromTo(rsvp, { opacity: 0.3 }, { opacity: 1, duration: 0.35 });
}
/** a count tag stays while its question is on; at the next question the older tags go (the things stay) */
const hideTags = () => Object.values(groups).forEach((g) => g.tag && gsap.to(g.tag, { autoAlpha: 0, duration: 0.4 }));
/** a prompt on the board while the child works (not read aloud): text with a shadow over the answer gems, never a
 *  speech bubble, so no bubble stays up once the child can answer */
let tipEl = null;
function prompt(t) {
  tipOff();
  tipEl = el("div", "boardTip", ui, { left: PICK.cx, top: PICK.top - 58 }, colorMD(t));
  uiIn(tipEl);
}
function tipOff() { if (!tipEl) return; const t = tipEl; tipEl = null; gsap.to(t, { opacity: 0, duration: 0.2, onComplete: () => t.remove() }); }
/** the things standing in front of a door fade back while it is knocked on, so the child can see the door to tap.
 *  Returns a function that brings them back */
const DOORZ = 1.22; // how close the camera comes to a knocking door
// someone knocks: the child opens the door and the replies fly in
async function knockDoor(di, kind, count) {
  repliesMini(false); // the replies are the subject again: every card shows
  gsap.set(valBox, { autoAlpha: 0 }); // and they do the counting: no second count beside the title
  const d = doors[di];
  d.classList.add("pulse");
  gsap.to(d, { filter: "brightness(1.15) saturate(1.1) drop-shadow(0 0 24px rgba(255,197,71,.8))", duration: 0.4 });
  sfx("knock");
  const knock = setInterval(() => { sfx("knock"); gsap.fromTo(d, { x: -4 }, { x: 4, duration: 0.05, repeat: 5, yoyo: true }); }, 2600);
  closeBubble();
  // the door takes the stage: the table slides away, the camera moves in on the door and the rest of the hall dims
  gsap.to([scroll?.el].filter(Boolean), { opacity: 0.12, duration: 0.3 });
  const dx = +d.dataset.x, dy = +d.dataset.y;
  sfx("whoosh");
  gsap.to(tg, { y: 160, autoAlpha: 0, duration: 0.6, ease: "power2.in" });
  await camTo({ x: dx, y: dy, s: DOORZ, tx: (W / 2 - dx) * 0.6, dur: 0.9, ease: "power2.inOut" });
  const dp = camPt(dx, dy, "far"), r = (DOOR_D / 2) * DOORZ;
  spotOn(dp.x, dp.y, r + 30);
  // the label sits above the door, never on it
  const tip = el("div", "doorTip", ui, { left: dp.x, top: dp.y - r - 66 }, "Tap the door! ▼");
  uiIn(tip);
  const h = await pointHand(dp.x + 30, dp.y + 30, 0);
  await new Promise((r) => onTap(d, r));
  clearInterval(knock); h.remove(); tip.remove(); d.classList.remove("pulse");
  sfx("creak");
  // the door swings open on its hinge, warm light pours out across the floor, and the replies fly out of the light
  const light = el("div", "doorLight", null, { left: parseFloat(d.style.left) + 12, top: parseFloat(d.style.top) + 12, width: DOOR_D - 24, height: DOOR_D - 24 });
  d.parentNode.insertBefore(light, d);
  const beam = el("div", "doorBeam", null, { left: dx - 150, top: dy + 70, width: 300, height: 380 });
  world.insertBefore(beam, world.firstChild);
  gsap.fromTo([light, beam], { opacity: 0 }, { opacity: 1, duration: 0.5 });
  await gsap.to(d, { rotationY: -108, transformPerspective: 650, transformOrigin: "0% 50%", duration: 0.65, ease: "power2.out" });
  const pf = playFx("portal", dx, dy + 70, { palette: kind === "d" ? "gold" : "plum", scale: 2 });
  const from = camPt(dx, dy, "far");
  for (let i = 0; i < count; i++) {
    rsvpCard(kind, from, i);
    if (kind !== "no") { vals[kind]++; valPills(valBox, vals, uses); }
    await wait(0.3);
  }
  pf.stop();
  await wait(0.4);
  gsap.to([scroll?.el].filter(Boolean), { opacity: 1, duration: 0.3 });
  gsap.to(d, { rotationY: 0, duration: 0.5, ease: "power2.in" });
  gsap.to([light, beam], { opacity: 0, duration: 0.5, onComplete: () => { light.remove(); beam.remove(); } });
  gsap.to(d, { filter: "brightness(.55) saturate(.8)", duration: 0.6 });
  // the door shuts, the hall comes back and the table glides in again
  spotOff(0.5);
  camRest(0.9);
  await gsap.to(tg, { y: 0, autoAlpha: 1, duration: 0.8, delay: 0.25, ease: "power3.out" });
}
// friends in all: every Yes card gets its number, one by one
async function countAll() {
  const cs = [...rsvp.querySelectorAll(".cards.yes .rc:not(.out)")];
  for (const [i, c] of cs.entries()) { el("i", "num", c, {}, String(i + 1)); sfx("star"); gsap.from(c.lastChild, { scale: 0, duration: 0.25, ease: "back.out(3)" }); await wait(0.16); }
  numbered = true;
}

// ---------- the equation bar: item name = plan, with gold seals over the letters ----------
const OPS = ["+", "−", "×"];
const EQ_Q = `<span class="lo">&thinsp;=&thinsp;</span><span class="q">?</span>`;
function renderPlan(q) {
  const head = `<span class="item">${q.name}</span>`;
  bar.innerHTML = head + `<span class="lo">&thinsp;=&thinsp;</span>` + q.plan.map((t) => OPS.includes(t) ? `&thinsp;${show([t])}&thinsp;` : (t === "m" || t === "d") ? `<span class="seal ${t}" data-k="${t}"><i class="sl">${t}</i></span>` : show([t])).join("");
  // the seals are asleep (grey) while the question is read: a tap on one ends the line, and they wake after it
  lock([...bar.querySelectorAll(".seal")]);
}
// each seal opens on its own tap, even while another one is still opening
async function crackSeals() {
  const seals = [...bar.querySelectorAll(".seal")];
  lock(seals, false);
  // a hand points at the next letter still to open, from the start (the dialogue sheet): m, then d
  let hand = null;
  const nudge = async () => {
    if (hand) { const h = hand; hand = null; gsap.to(h, { opacity: 0, duration: 0.2, onComplete: () => h.remove() }); }
    const s = seals.find((x) => !x.dataset.open); if (!s) return;
    const r = s.getBoundingClientRect(), p = toStage({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
    hand = await pointHand(p.x, p.y, 0);
  };
  nudge();
  await Promise.all(seals.map((s) => new Promise((res) => {
    s.classList.add("pulse");
    onTap(s, async () => { if (s.dataset.open) return; s.dataset.open = 1; s.classList.remove("pulse"); nudge(); await openSeal(s); res(); });
  })));
  if (hand) hand.remove();
}
// a seal opens in about a second: the number flies in, the coin turns once, the plain number shows
async function openSeal(s) {
  const k = s.dataset.k, v = String(vals[k]), sl = s.querySelector(".sl");
  const rr = s.getBoundingClientRect(), pp = toStage({ clientX: rr.left + rr.width / 2, clientY: rr.top + rr.height / 2 });
  // the value flies out of its m = 6 pill into the coin, so the eye follows the substitution
  const pill = valBox.querySelector(".vpill." + k);
  if (pill) {
    const pr = pill.getBoundingClientRect(), a = toStage({ clientX: pr.left + pr.width / 2, clientY: pr.top + pr.height / 2 });
    const fly = el("div", "flynum " + k, ui, { left: a.x, top: a.y }, v);
    gsap.fromTo(pill, { scale: 1.25 }, { scale: 1, duration: 0.4 });
    await gsap.fromTo(fly, { scale: 0.6 }, { left: pp.x, top: pp.y, scale: 1.1, opacity: 0.2, duration: 0.3, ease: "power2.inOut" });
    fly.remove();
  }
  // the written letter slides up and away (review 2: no coin, no glow)
  sfx("pop");
  await gsap.to(sl, { y: -30, opacity: 0, duration: 0.25, ease: "power1.in" });
  // then the plain number, shown whole: no half-drawn sums.
  // 2m with m = 6 reads 2 × 6, never "2 6" (which looks like twenty-six)
  gsap.set(s, { opacity: 0 });
  const afterNum = s.previousElementSibling && s.previousElementSibling.classList.contains("ln");
  s.classList.add("open");
  s.innerHTML = (afterNum ? '<span class="lo">×</span>' : "") + v;
  await gsap.fromTo(s, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" });
}
// the answers: three gems in a pill panel, bottom right, shown and switched on together
async function chooseNum(opts) {
  const panel = el("div", "pickbar", ui, { left: PICK.cx - 300, top: PICK.top, width: 600, height: 170 });
  const ls = opts.map((v, i) => el("div", "lantern big p3", ui, { left: PICK.cx - 75 + (i - 1) * PICK.gap, top: PICK.top + 10 }, String(v)));
  lock(ls);
  await gsap.from([panel, ...ls], { y: 40, opacity: 0, duration: 0.35, ease: "back.out(1.6)" });
  ls.forEach((l, i) => { l.style.animationDuration = 2 + i * 0.4 + "s"; l.classList.add("bobbing"); }); // a CSS bob: no script every frame
  return {
    ls, panel,
    pick: () => new Promise((res) => {
      lock(ls, false);
      ls.forEach((l, i) => (l.onpointerdown = (e) => { e.stopPropagation(); sfx("tap"); ls.forEach((x) => (x.onpointerdown = null)); lock(ls); res([opts[i], l]); }));
    }),
  };
}
/** a wrong number: the board says what it would mean (the table only ever gets the right number) */
function tooFew(q, n) { if (q.prep !== "friends") popup(n < q.ans ? `${n} is not enough!` : `${n} is too many!`, 1.6, 540, PICK.cx, "popup hint"); }
/** the board has gone: the things for the answer drop onto the table, or the friends are counted */
async function deliver(q) {
  if (q.prep === "friends") { await countAll(); return; }
  groups[q.prep] = place(q.prep, q.ans, { x: TX, y: 140 });
  await wait(0.6 + Math.min(q.ans * 0.03, 0.7));
}
// the working-out board comes down over the hall for a question and goes when it is solved
let board = null;
async function boardIn() {
  if (board) return;
  board = el("div", "wboard", null, { left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h });
  ui.insertBefore(board, ui.firstChild); // under every other piece of the UI
  gsap.set(QB.box, { opacity: 0 });
  QB.box.classList.add("onboard");
  sfx("whoosh");
  gsap.to(tg, { y: 120, autoAlpha: 0, duration: 0.45, ease: "power2.in" }); // the empty table steps out: the board would cut it in half
  await gsap.from(board, { y: -50, opacity: 0, duration: 0.45, ease: "power3.out" });
}
async function boardOut() {
  if (!board) return;
  const b = board;
  board = null;
  await gsap.to(QB.box, { opacity: 0, duration: 0.2 });
  await gsap.to(b, { y: -40, opacity: 0, duration: 0.4, ease: "power2.in" });
  b.remove();
  QB.box.classList.remove("onboard"); // the worked plan stays at the top of the hall
  gsap.to(QB.box, { opacity: 1, duration: 0.3 });
  await gsap.to(tg, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" }); // the table comes back for the answer to land on
}

function buildScene() {
  setFocus("table"); // the back wall steps back, so the table and the cards stand out
  setFore(0);
  buildTable();
  buildRsvp();
  numbered = false;
  QB = qbox();
  QB.box.classList.add("eq", "titled"); // the big equation bar, with the question's title over it
  bar = QB.plan; valBox = QB.vals;
}
// a jump into the middle of Part 3 (QA): the cards and the table as they would be by then
function catchUp(start) {
  const from = { x: 200, y: 200 };
  for (let i = 0; i < 6; i++) rsvpCard("m", from, i);
  vals.m = 6;
  if (start > 4) { for (let i = 0; i < 4; i++) rsvpCard("d", from, i); vals.d = 4; renumber(); numbered = true; }
  for (const q of Q.slice(0, start - 1)) if (FORM[q.prep]) groups[q.prep] = place(q.prep, FORM[q.prep](vals));
  hideGroups(true);
}

export async function runPart3(start = 1) {
  vals = { m: 0, d: 0 }; uses = "m";
  buildScene();
  checklist(Q);
  for (let i = 0; i < start - 1; i++) checkDone(i);
  drawVals();
  if (start > 1) {
    catchUp(start);
    drawVals();
    scroll = await planScroll({ left: 1205, top: 14 });
    scroll.el.classList.add("docked", "tab");
  } else {
    // the dialogue sheet: the door knocks first, the six replies come in, then Neel says it
    trio("trioTable");
    await afterTitle();
    await knockDoor(0, "m", 6);
    QB.show("6 monster friends said yes!");
    await say("neel", "The replies are here! 6 monster friends are coming.", { p: "happy", card: QB.box });
    // the party plan from Part 2 comes out again, then stays open at the side
    gsap.to(QB.box, { opacity: 0, duration: 0.3 });
    scroll = await planScroll({ left: 520, top: 96 });
    await maya("Look at our party plan. We wrote it when we did not know the number of friends. That is why we used m.", "explain", null, { show: "" });
    const mv = card(`<span class="mtxt">m</span> = 6`, { left: 1290, top: 150, translate: "-50% 0" }, "card lesson mval");
    await maya("Now we know that m is 6. So we just put 6 in place of m, and then work it out.", "cast", null, { card: mv });
    uiOut(mv);
    // the scroll goes to its place at the side, and the friends step back for the questions: Maya alone, bottom
    // left, so her bubble never covers the scroll
    closeBubble();
    solo("table");
    await scroll.dock({ left: 1205, top: 14 }); // the top-right corner (no star counter there)
    const ex = card(`<div class="tag">Maya explains</div><p>Number of glasses: ${show(["2", "m"])}</p><p>Put 6 in place of <span class="mtxt">m</span>: 2 × 6 = <b>12</b></p>`, { left: 470, top: 30, width: 680 }, "card lesson");
    await maya("For example, to know the number of glasses: 2 for each friend is 2m. Put 6 in place of m: 2 × 6 = 12 glasses.", "explain", undefined, { card: ex }); // the card shows it
    await gsap.to(ex, { opacity: 0, duration: 0.3 }); ex.remove();
    const go = card(`<h2>Find the exact number of things</h2>`, { left: 800, top: 380, translate: "-50% 0" }, "card lesson wtitle");
    await maya("Now you try! Find the exact number of each thing on the plan.", "cast", null, { card: go });
    await uiOut(go);
    gsap.to(QB.box, { opacity: 1, duration: 0.3 });
  }
  solo("table"); // one speaker at a time for the questions

  for (let qi = start - 1; qi < Q.length; qi++) {
    const q = Q[qi];
    checkCur(qi);
    hideTags();
    hideGroups();
    if (!q.arrive) repliesMini(true);
    setAnswer(q.ans);
    camRest(0.6); // no zoom: the cards, the table and the speaker all stay in frame
    if (q.arrive?.d) {
      bar.innerHTML = ""; uses = "d"; drawVals();
      QB.show("Listen! Someone is knocking!");
      await say("agni", "Listen! Someone is knocking! Tap the door!", { p: "shocked", card: QB.box });
      await knockDoor(2, "d", q.arrive.d);
    }
    await boardIn();
    uses = q.plan.filter((t) => t === "m" || t === "d").join("");
    drawVals();
    scroll.glow(ITEM[q.prep]);
    QB.show(q.title);
    renderPlan(q);
    gsap.fromTo(bar, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" });
    // the question is on the card (its title and the plan): the line is read from it, no bubble
    await say(q.who, q.line, { card: QB.box, p: q.who === "maya" ? "explain" : undefined });
    const iw = idleWatch(16, () => maya("Take your time. " + q.inact, "hint", null, { show: "" }));
    // the letters: the speaker says to tap them (said only: the board's tip shows it) and a hand points at once
    const tapTip = uses.length > 1 ? "Tap m and d to see the numbers!" : `Tap ${uses} to see the number!`;
    prompt(tapTip);
    const seals = crackSeals();
    say(q.tap, tapTip, { show: "" });
    await seals;
    tipOff(); // the seal prompt is done
    gsap.to(valBox, { autoAlpha: 0, duration: 0.3 }); // the numbers are in the bar now
    bar.insertAdjacentHTML("beforeend", EQ_Q);
    prompt(q.ask);
    const asked = q.askBy ? say(q.askBy, q.ask, { show: "" }) : null;
    const { ls, panel, pick } = await chooseNum(q.opts);
    await asked;
    let tries = 0;
    while (true) {
      iw.open();
      const [v, l] = await pick();
      iw.pause();
      tipOff(); // the question prompt goes as soon as the child answers
      const ok = v === q.ans;
      if (ok) { markRight(l); break; }
      tooFew(q, v);
      tries++;
      // a wrong gem gets a cross while Maya helps; then it is a normal gem again, so the answer is never
      // left alone on the panel before the third try. The bubble shows the working, short
      const unmark = markWrong(l);
      if (tries < 3) {
        const [said, shown] = tries === 1 ? q.h1 : q.h2;
        await maya(said, "hint", null, { show: shown });
        unmark();
        prompt(q.ask);
      } else {
        unmark();
        const good = ls[q.opts.indexOf(q.ans)];
        good.classList.add("answer");
        pointHand(parseFloat(good.style.left) + 50, parseFloat(good.style.top) + 60, 2.4);
        await maya(q.w3[0], "explain", null, { show: q.w3[1] }); // the right gem is lit
        break;
      }
    }
    iw.stop();
    tipOff();
    ls.forEach((l) => gsap.to(l, { scale: 0, duration: 0.25, onComplete: () => l.remove() }));
    gsap.to(panel, { opacity: 0, duration: 0.25, onComplete: () => panel.remove() });
    closeBubble();
    // the whole working, with the item's name, on the board
    const head = `<span class="item">${q.name}</span>`;
    // the working comes one step at a time, each one simpler than the last: 3 × 6 + 5, then 18 + 5, then 23
    const steps = q.work.split(" = ");
    bar.innerHTML = `${head}<span class="lo">&thinsp;=&thinsp;</span><span class="ln work"></span>`;
    const wk = bar.querySelector(".work");
    sfx("good");
    for (const [i, st] of steps.entries()) {
      const last = i === steps.length - 1;
      const sp = el("span", "step", wk, {}, (i ? "&nbsp;=&nbsp;" : "") + (last ? `<span style="color:#ffe066">${st}</span>` : st));
      gsap.fromTo(sp, { opacity: 0, x: 18 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" });
      if (i) sfx("chalk");
      if (!last) await wait(0.55);
    }
    gsap.fromTo(bar, { scale: 1.08 }, { scale: 1, duration: 0.5, ease: "back.out(2)" });
    playFx("collect", PICK.cx, 330, { palette: "gold", scale: 3, parent: ui });
    QB.sub(`<span class="win">${q.pop} ✓</span>`);
    await award(tries, PICK.cx, 420, 3);
    await wait(0.5);
    // solved: the board goes, and the party hall shows what the answer means
    await boardOut();
    await deliver(q);
    // the friend's praise with the number, said aloud (the dialogue sheet). Maya adds a "Correct!" only for the sweets
    // (3m is 3 × m, not 36), read from the card. Not after the third try: Maya has just shown it
    if (tries < 3) {
      await cheer(q.cue, { more: q.right });
      if (q.rule) { QB.sub(q.rule[1]); await maya(q.rule[0], "happy", null, { card: QB.box }); }
    }
    await wait(0.6);
    checkDone(qi);
    closeBubble();
    await wait(0.3);
  }
  gsap.to(QB.box, { opacity: 0, duration: 0.5 });
}
