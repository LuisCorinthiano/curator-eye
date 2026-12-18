// The Curator's Eye page controller. Wires the review studio buttons to the same
// CuratorStore methods the assistant's website_* actions call. Original code, MIT License.
import { CuratorStore } from "./curator-store.js";

export class CuratorPage {
  constructor(store = new CuratorStore()) {
    this.store = store;
    this.bound = false;
    this.els = {};
  }

  // ---- Operations (shared by page handlers and site-actions.js) ----

  getState() {
    return this.store.getState();
  }

  analyzeScene() {
    const result = this.store.analyzeScene();
    this.after(result, `Review complete: score ${result.receipt.score} — ${result.receipt.verdict}`);
    return result;
  }

  decideProposal(proposalId, decision) {
    const result = this.store.decideProposal(proposalId, decision);
    if (result.ok) {
      const text = result.receipt.decision === "approved"
        ? `Visitor approved "${result.receipt.requestText}" — in the chat, ask Twinspot Atelier to apply it; Atelier opens its own confirmation window.`
        : `Visitor declined "${result.receipt.label}". Nothing is sent to Twinspot Atelier.`;
      this.after(result, text);
    } else {
      this.after(result, result.reason);
    }
    return result;
  }

  recordPartnerSummary(args) {
    const result = this.store.recordPartnerSummary(args);
    this.after(result, result.ok ? `Partner scene recorded: ${result.receipt.title}.` : result.reason);
    return result;
  }

  recordPartnerResult(proposalId, ok, reference, message) {
    const result = this.store.recordPartnerResult(proposalId, ok, reference, message);
    this.after(result, result.ok ? `Partner result recorded: ${ok ? "applied" : "not applied"}.` : result.reason);
    return result;
  }

  after(result, message) {
    this.render();
    this.setStatus(message, !result.ok);
  }

  // ---- Browser wiring ----

  boot() {
    if (this.bound || typeof document === "undefined" || !document.getElementById("review-button")) return;
    this.bound = true;
    const $ = (id) => document.getElementById(id);
    this.els = {
      partnerLink: $("partner-link"),
      partnerNetworkUrl: $("partner-network-url"),
      sceneTitle: $("demo-scene-title"),
      sceneSummary: $("demo-scene-summary"),
      criteria: $("criteria-list"),
      diffList: $("demo-diff-list"),
      reviewButton: $("review-button"),
      score: $("review-score"),
      verdict: $("review-verdict"),
      critique: $("critique-list"),
      proposals: $("proposal-list"),
      consent: $("consent-panel"),
      partnerRead: $("partner-read-panel"),
      partnerResult: $("partner-result-panel"),
      status: $("curator-status"),
    };
    if (this.els.partnerLink?.getAttribute("href")) {
      this.store.partnerLink = this.els.partnerLink.getAttribute("href");
    }
    if (this.els.partnerNetworkUrl?.textContent.trim()) {
      this.store.partnerNetworkUrl = this.els.partnerNetworkUrl.textContent.trim();
    }
    this.els.reviewButton.addEventListener("click", () => this.analyzeScene());
    this.render();
  }

  setStatus(message, bad) {
    if (!this.bound || !this.els.status) return;
    this.els.status.textContent = message;
    this.els.status.classList.toggle("bad", !!bad);
  }

  render() {
    if (!this.bound || !this.els.proposals) return;
    const state = this.store.getState();
    const { scene, review, consent, partnerRead, partnerResult } = state;
    this.els.sceneTitle.textContent = scene.title;
    this.els.sceneSummary.textContent = scene.summary;
    this.els.criteria.innerHTML = "";
    for (const c of state.criteria) {
      const li = document.createElement("li");
      li.textContent = c;
      this.els.criteria.append(li);
    }
    this.els.diffList.innerHTML = "";
    for (const d of scene.differences) {
      const li = document.createElement("li");
      const tag = document.createElement("span");
      tag.className = "kind-tag";
      tag.textContent = d.kind;
      const label = document.createElement("span");
      label.textContent = d.label;
      li.append(tag, label);
      this.els.diffList.append(li);
    }
    this.els.score.textContent = review ? `${review.score} / 100` : "Not reviewed";
    this.els.verdict.textContent = review ? review.verdict : "Run the review to grade this scene's balance and see proposals.";
    this.els.critique.innerHTML = "";
    for (const line of review ? review.critique : []) {
      const li = document.createElement("li");
      li.textContent = line;
      this.els.critique.append(li);
    }
    this.els.proposals.innerHTML = "";
    for (const p of review ? review.proposals : []) {
      const card = document.createElement("article");
      card.className = "proposal";
      const head = document.createElement("h3");
      head.textContent = p.title;
      const rationale = document.createElement("p");
      rationale.textContent = p.rationale;
      const chip = document.createElement("span");
      chip.className = "kind-chip";
      chip.textContent = p.kind;
      const meta = document.createElement("p");
      meta.className = "proposal-meta";
      meta.textContent = `Partner target: ${p.targetId} (${p.targetLabel}) · kind: ${p.kind}`;
      const actions = document.createElement("div");
      actions.className = "proposal-actions";
      const approve = document.createElement("button");
      approve.type = "button";
      approve.className = "btn small";
      const declinedAlready = consent?.proposalId === p.id && consent.decision === "declined";
      const approvedAlready = consent?.proposalId === p.id && consent.decision === "approved";
      approve.textContent = approvedAlready ? "Approved" : "Approve for Atelier";
      approve.addEventListener("click", () => this.decideProposal(p.id, "approved"));
      const decline = document.createElement("button");
      decline.type = "button";
      decline.className = "btn ghost small";
      decline.textContent = declinedAlready ? "Declined" : "Decline";
      decline.addEventListener("click", () => this.decideProposal(p.id, "declined"));
      actions.append(approve, decline);
      card.append(head, chip, meta, rationale, actions);
      this.els.proposals.append(card);
    }
    if (!review || !review.proposals.length) {
      if (review) {
        const p = document.createElement("p");
        p.className = "muted";
        p.textContent = "This review suggests no further changes; the scene already meets the criteria.";
        this.els.proposals.append(p);
      }
    }
    this.els.consent.textContent = consent
      ? consent.decision === "approved"
        ? `Consent recorded: visitor approved "${consent.label}". Ask the assistant in the chat to request this change from Twinspot Atelier. Atelier will open its own confirmation window before adding it.`
        : `Consent recorded: visitor declined "${consent.label}". Nothing is sent to Twinspot Atelier.`
      : "No proposal consent recorded yet. Approve a proposal to authorize asking Twinspot Atelier to apply it.";
    this.els.consent.className = consent ? `notice ${consent.decision}` : "notice";
    this.els.partnerRead.textContent = partnerRead
      ? `${partnerRead.title} (${partnerRead.sceneId}) — ${partnerRead.differenceCount} differences. ${partnerRead.summary}`
      : "No partner scene read recorded yet. Ask the assistant in the chat to read Twinspot Atelier's scene summary; the assistant records the partner's reply here.";
    this.els.partnerResult.textContent = partnerResult
      ? `${partnerResult.ok ? "Applied" : "Not applied"}: ${partnerResult.message}${partnerResult.reference ? ` · reference ${partnerResult.reference}` : ""}`
      : "No partner application result recorded yet.";
    this.els.partnerResult.className = partnerResult ? `notice ${partnerResult.ok ? "approved" : "declined"}` : "notice";
  }
}

export class App {
  static page = new CuratorPage();
}

if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.boot());
  } else {
    App.page.boot();
  }
}
