// The Curator's Eye: standalone scene review state. Pure logic, no DOM.
// The demo scene spec describes a real Twinspot Atelier scene (the Lantern Bazaar) and
// the review rules below turn its difference mix into concrete, fair proposals.

export const DEMO_SCENE = {
  id: "bazaar",
  title: "The Lantern Bazaar",
  summary: "A canal night market strung with gold lanterns, a domed palace, a bridge and a striped spice stall.",
  differences: [
    { id: "moon-flip", label: "the crescent moon is mirrored", kind: "flip" },
    { id: "tower-window", label: "the tower window went dark", kind: "remove" },
    { id: "lantern-missing", label: "a lantern is missing from the right string", kind: "remove" },
    { id: "lantern-color", label: "one lantern changed from gold to teal", kind: "recolor" },
    { id: "bridge-post", label: "a bridge post is missing", kind: "remove" },
    { id: "canopy-stripe", label: "a canopy stripe changed to teal", kind: "recolor" },
    { id: "spice-count", label: "the red spice mound is missing", kind: "remove" },
    { id: "rug-diamond", label: "the rug medallion lost its centre", kind: "remove" },
  ],
};

export const REVIEW_CRITERIA = [
  "Every scene keeps at least six differences so the hunt feels substantial.",
  "At most half the differences are removals: missing objects are easiest to spot, so a removal-heavy set plays too fast.",
  "At least three kinds of change appear across the set (for example flip, recolor, move, remove) so the hunt asks for different kinds of looking.",
  "New proposals prefer edge and skyline details, keeping the crowded centre readable.",
];

// Atelier's real studio targets on the Lantern Bazaar and the kinds each supports.
export const PARTNER_TARGETS = [
  { id: "palace-dome", label: "the palace dome", zone: "skyline", kinds: ["recolor", "move"] },
  { id: "quay-lantern", label: "the floating lantern", zone: "edge", kinds: ["recolor", "move"] },
  { id: "potted-palm", label: "the potted palm", zone: "edge", kinds: ["recolor", "flip"] },
  { id: "minaret-turret", label: "the minaret turret", zone: "skyline", kinds: ["recolor", "flip"] },
];

const KIND_VERBS = { recolor: "Recolor", flip: "Mirror", move: "Shift", remove: "Remove" };

function kindCounts(differences) {
  const counts = { recolor: 0, flip: 0, move: 0, remove: 0 };
  for (const d of differences) {
    if (Object.hasOwn(counts, d.kind)) counts[d.kind] += 1;
  }
  return counts;
}

export function reviewSpec(scene) {
  const counts = kindCounts(scene.differences);
  const total = scene.differences.length;
  const kindsPresent = Object.keys(counts).filter((k) => counts[k] > 0);
  const removalRatio = total ? counts.remove / total : 0;
  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        100
          - Math.max(0, removalRatio - 0.5) * 120
          - (total < 6 ? (6 - total) * 10 : 0)
          - (kindsPresent.length < 3 ? (3 - kindsPresent.length) * 12 : 0),
      ),
    ),
  );
  const proposals = [];
  // Proposal 1: add a shift if none exists. The palace dome is a large skyline shape.
  if (counts.move === 0) {
    const target = PARTNER_TARGETS.find((t) => t.id === "palace-dome");
    proposals.push({
      id: `p-${target.id}-move`,
      kind: "move",
      targetId: target.id,
      targetLabel: target.label,
      title: `Shift ${target.label} slightly`,
      rationale: "No shift appears in the default set, so a small spatial displacement adds a fresh kind of looking on a large skyline shape. The change stays easy to describe and verify.",
      requestText: `Add a move difference to ${target.id} (${target.label}) on the Lantern Bazaar scene.`,
    });
  }
  // Proposal 2: add a mirror on an edge target when flips are fewer than two.
  if (counts.flip < 2) {
    const target = PARTNER_TARGETS.find((t) => t.id === "potted-palm");
    proposals.push({
      id: `p-${target.id}-flip`,
      kind: "flip",
      targetId: target.id,
      targetLabel: target.label,
      title: `Mirror ${target.label}`,
      rationale: "Only one mirror exists today. The potted palm sits at the edge, so mirroring it adds variety without crowding the busy centre of the market.",
      requestText: `Add a flip difference to ${target.id} (${target.label}) on the Lantern Bazaar scene.`,
    });
  }
  // Proposal 3: recolor the small floating lantern to keep the removal share in check.
  if (removalRatio >= 0.5) {
    const target = PARTNER_TARGETS.find((t) => t.id === "quay-lantern");
    proposals.push({
      id: `p-${target.id}-recolor`,
      kind: "recolor",
      targetId: target.id,
      targetLabel: target.label,
      title: `Recolor ${target.label}`,
      rationale: "Five of eight default differences are removals, which plays fast. Recoloring a small edge lantern adds a colour-focused find without cluttering the main stalls.",
      requestText: `Add a recolor difference to ${target.id} (${target.label}) on the Lantern Bazaar scene.`,
    });
  }
  const critique = [
    `${total} differences with ${counts.remove} removals, ${counts.recolor} recolors, ${counts.flip} mirrors and ${counts.move} shifts.`,
    removalRatio > 0.5
      ? "Removal-heavy: over half the set is missing objects, so the hunt leans on spotting absences."
      : "Removal share is balanced against other kinds of change.",
    kindsPresent.length < 3
      ? `Only ${kindsPresent.length} kinds of change appear; add another kind for variety.`
      : `${kindsPresent.length} kinds of change appear across the set.`,
    "Proposals stay on edge or skyline details so the centre remains readable.",
  ];
  let verdict = "Strong balance: the set mixes kinds of change and keeps removals in check.";
  if (score < 70) verdict = "Needs revision: the set is removal-heavy or too narrow in kinds; apply a proposal or adjust the scene.";
  else if (score < 90) verdict = "Fair balance: playable as-is, and the proposals below broaden the kinds of looking.";
  return {
    sceneId: scene.id,
    title: scene.title,
    score,
    counts,
    kindsPresent,
    removalRatio: Math.round(removalRatio * 100) / 100,
    verdict,
    critique,
    proposals: proposals.slice(0, 3),
  };
}

export class CuratorStore {
  constructor(scene = DEMO_SCENE) {
    this.demoScene = scene;
    this.review = null;
    this.consent = null; // { proposalId, decision, label }
    this.partnerRead = null; // { sceneId, title, differenceCount, summary }
    this.partnerResult = null; // { proposalId, ok, reference, message }
    this.version = 0;
    this.lastAction = null;
    this.partnerLink = "https://luiscorinthiano.github.io/twinspot-atelier/";
    this.partnerNetworkUrl = "https://luiscorinthiano.github.io/twinspot-atelier/twinspot_atelier";
  }

  #state() {
    this.version += 1;
    const state = this.getState();
    return state;
  }

  #done(action, result) {
    this.version += 1;
    this.lastAction = { action, ...result };
    return { ...result, state: this.getState() };
  }

  getState() {
    return {
      version: this.version,
      scene: {
        id: this.demoScene.id,
        title: this.demoScene.title,
        summary: this.demoScene.summary,
        differenceCount: this.demoScene.differences.length,
        differences: this.demoScene.differences.map((d) => ({ ...d })),
      },
      criteria: [...REVIEW_CRITERIA],
      review: this.review ? JSON.parse(JSON.stringify(this.review)) : null,
      consent: this.consent ? { ...this.consent } : null,
      partnerRead: this.partnerRead ? { ...this.partnerRead } : null,
      partnerResult: this.partnerResult ? { ...this.partnerResult } : null,
      facts: {
        partnerName: "Twinspot Atelier",
        partnerLink: this.partnerLink,
        partnerNetworkUrl: this.partnerNetworkUrl,
        linking:
          "Reads Twinspot Atelier's shared scene summary and can request one studio difference through Atelier's shared add_difference_from_partner write. Atelier accepts calls only from this site's exact origins and opens its own confirmation window for every add.",
        cannot: "This site cannot edit Twinspot Atelier directly, save reviews, send emails, create accounts or take payment.",
      },
      lastAction: this.lastAction,
    };
  }

  analyzeScene() {
    this.review = reviewSpec(this.demoScene);
    this.consent = null;
    this.partnerResult = null;
    const result = {
      ok: true,
      receipt: {
        sceneId: this.review.sceneId,
        score: this.review.score,
        verdict: this.review.verdict,
        proposalIds: this.review.proposals.map((p) => p.id),
      },
    };
    return this.#done("analyzeScene", result);
  }

  proposal(proposalId) {
    return (this.review?.proposals || []).find((p) => p.id === proposalId) || null;
  }

  decideProposal(proposalId, decision) {
    if (!this.review) return { ok: false, reason: "No review exists yet. Run website_analyze_scene first.", field: "proposalId" };
    const proposal = this.proposal(proposalId);
    if (!proposal) {
      const ids = this.review.proposals.map((p) => p.id).join(", ");
      return { ok: false, reason: `Unknown proposal "${proposalId}". Current proposals: ${ids || "none"}.`, field: "proposalId" };
    }
    if (!["approved", "declined"].includes(decision)) {
      return { ok: false, reason: 'decision must be "approved" or "declined".', field: "decision" };
    }
    this.consent = { proposalId, decision, label: proposal.title };
    const result = { ok: true, receipt: { proposalId, decision, kind: proposal.kind, targetId: proposal.targetId, requestText: proposal.requestText } };
    return this.#done("decideProposal", result);
  }

  recordPartnerSummary(args) {
    const sceneId = args.sceneId || this.demoScene.id;
    const title = String(args.title || "").trim();
    const summary = String(args.summary || "").trim();
    const differenceCount = args.differenceCount;
    if (!title) return { ok: false, reason: "Give the scene title the partner reported.", field: "title" };
    if (!summary) return { ok: false, reason: "Give the partner scene summary facts the partner reported.", field: "summary" };
    if (!Number.isInteger(differenceCount) || differenceCount < 0) {
      return { ok: false, reason: "differenceCount must be the partner's reported whole number of differences.", field: "differenceCount" };
    }
    this.partnerRead = { sceneId, title, differenceCount, summary };
    const result = { ok: true, receipt: { sceneId, title, differenceCount } };
    return this.#done("recordPartnerSummary", result);
  }

  recordPartnerResult(proposalId, ok, reference, message) {
    if (!this.proposal(proposalId)) {
      const ids = (this.review?.proposals || []).map((p) => p.id).join(", ");
      return { ok: false, reason: `Unknown proposal "${proposalId}". Current proposals: ${ids || "none"}.`, field: "proposalId" };
    }
    if (this.consent?.proposalId !== proposalId || this.consent.decision !== "approved") {
      return { ok: false, reason: "No approved visitor consent is recorded for that proposal. Ask the visitor first and call website_decide_proposal with approved before a partner request.", field: "proposalId" };
    }
    if (typeof ok !== "boolean") return { ok: false, reason: "ok must be true or false from the partner result.", field: "ok" };
    const note = String(message || "").trim();
    if (!note) return { ok: false, reason: "Give a short message from the partner result so the page reports what happened.", field: "message" };
    const ref = String(reference || "").trim();
    if (ok && !ref) return { ok: false, reason: "A successful partner result includes a reference; pass it.", field: "reference" };
    this.partnerResult = { proposalId, ok, reference: ref, message: note };
    const result = { ok: true, receipt: { proposalId, ok, reference: ref } };
    return this.#done("recordPartnerResult", result);
  }
}
