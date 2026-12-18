// Registers The Curator's Eye operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only names in
// "actions.agentTools" become model tools, called website_<name>.
import { App } from "./js/curator-app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.stateAction());
    actions.register(SiteActions.analyzeAction());
    actions.register(SiteActions.decideAction());
    actions.register(SiteActions.partnerSummaryAction());
    actions.register(SiteActions.partnerResultAction());
  }

  static stateAction() {
    return {
      name: "get_curator_state",
      description: "Read The Curator's Eye page state: the standalone demo scene spec, review criteria, latest review and proposals, recorded visitor consent, recorded partner scene read and partner result, and the Twinspot Atelier partner link and network URL. Call it before answering about the review or consent, and again in each turn that needs current state: the visitor can also use the page buttons.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static analyzeAction() {
    return {
      name: "analyze_scene",
      description: "Call it only when the visitor asks to review the demo scene. Grade the scene's balance from its difference mix, write a critique and one to three fair proposals that name real Twinspot Atelier targets and supported kinds, and show them on the page. Clears earlier consent and partner result. Returns the score, verdict and proposal ids with the updated state.",
      effect: "write",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.analyzeScene(),
    };
  }

  static decideAction() {
    return {
      name: "decide_proposal",
      description: 'Call it only when the visitor asks you to record their explicit approval or decline of a proposal shown on the page. Record that consent decision for one proposal from website_get_curator_state or website_analyze_scene. Approval returns the exact requestText for the partner call; it sends nothing to Twinspot Atelier itself. Returns ok true with the receipt or ok false with the reason.',
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["proposalId", "decision"],
        properties: {
          proposalId: { type: "string", minLength: 1, maxLength: 80, description: "Proposal id such as p-palace-dome-move." },
          decision: { type: "string", enum: ["approved", "declined"], description: "The visitor's explicit decision." },
        },
      },
      execute: (args) => App.page.decideProposal(args.proposalId, args.decision),
    };
  }

  static partnerSummaryAction() {
    return {
      name: "record_partner_summary",
      description: "Call it only when the visitor asks you to read Twinspot Atelier's scene, and after the partner tool replies successfully. Save the partner's reported scene title, difference count and summary so the page's partner panel shows the real read. Use only facts from the partner reply; never invent them.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["title", "differenceCount", "summary"],
        properties: {
          sceneId: { type: "string", enum: ["bazaar", "greenhouse", "menagerie"], description: "Scene id the partner reported; defaults to bazaar." },
          title: { type: "string", minLength: 1, maxLength: 120, description: "Scene title from the partner reply." },
          differenceCount: { type: "integer", minimum: 0, maximum: 100, description: "Whole number of differences the partner reported." },
          summary: { type: "string", minLength: 1, maxLength: 1200, description: "Short factual summary of the partner scene reply." },
        },
      },
      execute: (args) => App.page.recordPartnerSummary(args),
    };
  }

  static partnerResultAction() {
    return {
      name: "record_partner_result",
      description: "Call it only when the visitor asks to apply a proposal to Twinspot Atelier and after the partner tool returns. Save the partner's actual result: ok true only when its receipt says ok true, with its reference and a short message; otherwise ok false with the partner's reason. Refuses if the visitor has not approved that proposal. Never report a failure as success.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["proposalId", "ok", "message"],
        properties: {
          proposalId: { type: "string", minLength: 1, maxLength: 80, description: "Proposal id the partner request was about." },
          ok: { type: "boolean", description: "True only when the partner receipt says ok true." },
          reference: { type: "string", maxLength: 160, description: "Partner receipt reference, required when ok is true." },
          message: { type: "string", minLength: 1, maxLength: 600, description: "Short factual message from the partner result or refusal." },
        },
      },
      execute: (args) => App.page.recordPartnerResult(args.proposalId, args.ok, args.reference || "", args.message),
    };
  }
}

export const registerActions = SiteActions.registerActions;
