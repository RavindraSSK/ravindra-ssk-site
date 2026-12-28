import type { ReactElement } from "react";

import type { CodedDiagramId } from "@/lib/ssk-ai/types";

function pickActive(total: number, count: number) {
  const active = new Set<number>();
  let cursor = 11;
  while (active.size < count) {
    active.add(cursor % total);
    cursor += 19;
  }
  return active;
}

function ExpertCells({
  columns,
  rows,
  activeCount,
  label,
}: {
  columns: number;
  rows: number;
  activeCount: number;
  label: string;
}) {
  const total = columns * rows;
  const active = pickActive(total, activeCount);
  return (
    <div
      className="ssk-experts"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      aria-hidden="true"
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={active.has(index) ? "ssk-experts__cell is-active" : "ssk-experts__cell"}
        />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}

function ChipRow({ chips }: { chips: string[] }) {
  return (
    <ul className="ssk-diagram__chips">
      {chips.map((chip) => (
        <li key={chip}>{chip}</li>
      ))}
    </ul>
  );
}

export function QwenMoeDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--stack">
      <div className="ssk-diagram__panel">
        <p className="ssk-diagram__kicker">2.4T total parameters</p>
        <ExpertCells columns={32} rows={16} activeCount={20} label="512 expert cells with a small activated subset" />
        <p className="ssk-diagram__callout">512 MoE experts · ≈95B activated per token</p>
      </div>
      <div className="ssk-diagram__layers">
        <div className="ssk-diagram__layer-col">
          <span className="ssk-diagram__layer ssk-diagram__layer--linear">Linear attention</span>
          <span className="ssk-diagram__layer ssk-diagram__layer--full">Full attention</span>
          <span className="ssk-diagram__layer ssk-diagram__layer--linear">Linear attention</span>
          <span className="ssk-diagram__layer ssk-diagram__layer--full">Full attention</span>
        </div>
        <p className="ssk-diagram__side">92 layers</p>
      </div>
      <div className="ssk-context-bar" aria-label="Context window">
        <div className="ssk-context-bar__native">
          <span>Native: 262,144 tokens</span>
        </div>
        <div className="ssk-context-bar__extend">
          <span>Qwen-stated extension: ~1.01M</span>
        </div>
      </div>
      <ChipRow chips={["Open weights", "Day-zero vLLM/SGLang", "Configurable reasoning effort"]} />
    </div>
  );
}

export function MaiThinkingDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--compare">
      <div className="ssk-diagram__split">
        <div className="ssk-diagram__panel">
          <p className="ssk-diagram__kicker">Dense (illustrative)</p>
          <div className="ssk-dense-block" aria-hidden="true" />
          <p className="ssk-diagram__callout">all parameters compute per token</p>
        </div>
        <p className="ssk-diagram__arrow" aria-hidden="true">
          sparse routing
        </p>
        <div className="ssk-diagram__panel">
          <p className="ssk-diagram__kicker">MAI-Thinking-1</p>
          <ExpertCells
            columns={16}
            rows={8}
            activeCount={4}
            label="Expert cells with a small activated subset"
          />
          <p className="ssk-diagram__callout">≈35B of ≈1T active per token</p>
        </div>
      </div>
      <ChipRow
        chips={[
          "256K context",
          "Function calling",
          "Developer instructions",
          "Chat Completions compatible",
          "Foundry public preview",
        ]}
      />
    </div>
  );
}

export function NvidiaSwitchyardDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--flow">
      <div className="ssk-switchyard">
        <div className="ssk-flow__box ssk-switchyard__goal">User goal / long-running task</div>
        <div className="ssk-flow__hub ssk-switchyard__hub">NeMo Switchyard — routes each request</div>
        <div className="ssk-flow__tiers ssk-switchyard__tiers">
          <div className="ssk-flow__tier ssk-flow__tier--thin">
            <span className="ssk-flow__meta">few calls</span>
            <p>Frontier reasoning model — planning, hard decisions</p>
          </div>
          <div className="ssk-flow__tier ssk-flow__tier--thick">
            <span className="ssk-flow__meta">high volume</span>
            <p>Nemotron 3.5 Lightning — 30B MoE, 3B active — tool calls · validation · formatting</p>
          </div>
        </div>
        <div className="ssk-flow__box ssk-flow__box--loop ssk-switchyard__tools">Tools / environment</div>
      </div>
      <p className="ssk-diagram__loop-note">Both tiers connect to tools / environment, looping back to the hub</p>
      <ChipRow chips={["Open weights + data + recipes", "Speculative decoding", "BF16/NVFP4"]} />
    </div>
  );
}

export function OpenaiDaybreakDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--access">
      <div className="ssk-access">
        <ul className="ssk-access__actors">
          <li>Security researchers</li>
          <li>Enterprise security teams</li>
          <li>Defensive orgs</li>
        </ul>
        <div className="ssk-access__gate" role="img" aria-label="Approval and security requirements">
          <span className="ssk-access__lock" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
              <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.7" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </span>
          <span>Approval &amp; security requirements</span>
        </div>
        <div className="ssk-access__tiers">
          <div className="ssk-access__tier ssk-access__tier--blue">
            Daybreak Blue: GPT-5.6 Sol, defensive configuration
          </div>
          <div className="ssk-access__tier ssk-access__tier--red">
            <span>tighter access</span>
            Daybreak Red: specialized cyber models incl. GPT-5.6-Cyber
          </div>
        </div>
      </div>
      <ChipRow
        chips={[
          "Secure-code review",
          "Vulnerability research",
          "Incident response",
          "Vulnerability management",
          "Patch validation",
        ]}
      />
      <p className="ssk-diagram__rail">Distribution: OpenAI · Amazon Bedrock (eligible customers).</p>
    </div>
  );
}

export function TieredOpsDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--pipeline">
      <ol className="ssk-pipeline">
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--box">Inbox</span>
        </li>
        <li className="ssk-pipeline__stage ssk-pipeline__stage--router">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--diamond">Router</span>
          <div className="ssk-pipeline__split">
            <div className="ssk-pipeline__path ssk-pipeline__path--thick">
              <span className="ssk-flow__meta">most steps</span>
              <p>Executor — routine steps</p>
            </div>
            <div className="ssk-pipeline__path ssk-pipeline__path--thin">
              <span className="ssk-flow__meta">few steps</span>
              <p>Reasoner — hard steps</p>
            </div>
          </div>
        </li>
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--cylinder">Tools &amp; state</span>
        </li>
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--box">Actions</span>
        </li>
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--box">Result + routing log</span>
        </li>
      </ol>
    </div>
  );
}

export function WeathernextEnsembleDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--stack">
      <div className="ssk-diagram__panel">
        <p className="ssk-diagram__kicker">One cyclone, many futures</p>
        <ExpertCells
          columns={25}
          rows={8}
          activeCount={48}
          label="A grid of ensemble members, a subset highlighted as sampled scenarios"
        />
        <p className="ssk-diagram__callout">up to 1,000 scenarios per cyclone (Google-stated)</p>
      </div>
      <div className="ssk-context-bar" aria-label="Forecast outputs and horizon">
        <div className="ssk-context-bar__native">
          <span>Track · intensity · wind structure</span>
        </div>
        <div className="ssk-context-bar__extend">
          <span>Up to 15 days ahead</span>
        </div>
      </div>
      <ChipRow chips={["Open code + weights", "Published in Nature", "2-mini fits one TPU"]} />
    </div>
  );
}

export function AgentPluginsDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--flow">
      <div className="ssk-plugin-flow">
        <div className="ssk-flow__box">Agent Skill + the MCP servers it needs</div>
        <div className="ssk-flow__hub">One plugin package — shared manifest &amp; layout</div>
        <div className="ssk-flow__tiers">
          <div className="ssk-flow__tier ssk-flow__tier--thick">
            <span className="ssk-flow__meta">same package</span>
            <p>Compatible client A — e.g. an IDE agent</p>
          </div>
          <div className="ssk-flow__tier ssk-flow__tier--thick">
            <span className="ssk-flow__meta">same package</span>
            <p>Compatible client B — e.g. a terminal agent</p>
          </div>
        </div>
        <div className="ssk-flow__box ssk-flow__box--loop">Client-specific extensions stay in their own namespaces</div>
      </div>
      <ChipRow chips={["Open spec v1.0", "Validation & failure isolation", "Portable path variables"]} />
    </div>
  );
}

export function PolicyGateDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--pipeline">
      <ol className="ssk-pipeline">
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--box">Content</span>
        </li>
        <li className="ssk-pipeline__stage ssk-pipeline__stage--router">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--diamond">Policy check</span>
          <div className="ssk-pipeline__split">
            <div className="ssk-pipeline__path ssk-pipeline__path--thick">
              <span className="ssk-flow__meta">most traffic</span>
              <p>Passes — forwarded unchanged</p>
            </div>
            <div className="ssk-pipeline__path ssk-pipeline__path--thin">
              <span className="ssk-flow__meta">flagged</span>
              <p>Blocked or routed to review</p>
            </div>
          </div>
        </li>
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--cylinder">Policy files</span>
        </li>
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--box">App / model</span>
        </li>
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--box">Decision + log</span>
        </li>
      </ol>
    </div>
  );
}

export function SpadeLoopDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--flow">
      <div className="ssk-plugin-flow">
        <div className="ssk-flow__box">One LLM, two roles</div>
        <div className="ssk-flow__hub">
          Environment Designer — writes executable Gym-style reset() / step() worlds with rewards &amp; verification
        </div>
        <div className="ssk-flow__tiers">
          <div className="ssk-flow__tier ssk-flow__tier--thick">
            <span className="ssk-flow__meta">learns inside</span>
            <p>Reasoning Agent — acts in the generated environment</p>
          </div>
          <div className="ssk-flow__tier ssk-flow__tier--thin">
            <span className="ssk-flow__meta">feedback</span>
            <p>Regret signal keeps tasks at the capability boundary</p>
          </div>
        </div>
        <div className="ssk-flow__box ssk-flow__box--loop">Harder environments as the agent improves — the loop repeats</div>
      </div>
      <ChipRow chips={["Executable environments", "Adaptive difficulty", "Scaled to 30B (paper-reported)"]} />
    </div>
  );
}

export function BiomarkerAgentsDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--flow">
      <div className="ssk-plugin-flow">
        <div className="ssk-flow__box">Research directive</div>
        <div className="ssk-flow__hub">Orchestrator — decomposes the task; a shared fact sheet keeps every claim traceable</div>
        <div className="ssk-flow__tiers">
          <div className="ssk-flow__tier ssk-flow__tier--thick">
            <span className="ssk-flow__meta">produce</span>
            <p>Hypothesis, statistics &amp; model-training agents — deterministic code computes the numbers</p>
          </div>
          <div className="ssk-flow__tier ssk-flow__tier--thin">
            <span className="ssk-flow__meta">attack</span>
            <p>Critic &amp; Defender — adversarial review + 11-check validation battery</p>
          </div>
        </div>
        <div className="ssk-flow__box ssk-flow__box--loop">
          Human researchers supervise; output is ranked biomarker candidates, not clinical findings
        </div>
      </div>
      <ChipRow chips={["3 cohorts · 9,279 observations", "Literature-grounded", "Human-supervised"]} />
    </div>
  );
}

export function AgenticSearchDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--pipeline">
      <ol className="ssk-pipeline">
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--box">Question</span>
        </li>
        <li className="ssk-pipeline__stage ssk-pipeline__stage--router">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--diamond">Agent loop</span>
          <div className="ssk-pipeline__split">
            <div className="ssk-pipeline__path ssk-pipeline__path--thick">
              <span className="ssk-flow__meta">iterate</span>
              <p>search · open · navigate · read · grep</p>
            </div>
            <div className="ssk-pipeline__path ssk-pipeline__path--thin">
              <span className="ssk-flow__meta">verify</span>
              <p>Check the evidence actually supports the claim</p>
            </div>
          </div>
        </li>
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--cylinder">Existing document indexes</span>
        </li>
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--box">Evidence trail</span>
        </li>
        <li className="ssk-pipeline__stage">
          <span className="ssk-pipeline__shape ssk-pipeline__shape--box">Cited answer</span>
        </li>
      </ol>
    </div>
  );
}

export function MhsBridgeDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--flow">
      <div className="ssk-plugin-flow">
        <div className="ssk-flow__box">Experiment plan — reviewed and approved by a human</div>
        <div className="ssk-flow__hub">
          MHS-style device layer — standard primitives: read state · write state · declared safety constraints &amp;
          capabilities
        </div>
        <div className="ssk-flow__tiers">
          <div className="ssk-flow__tier ssk-flow__tier--thick">
            <span className="ssk-flow__meta">routine</span>
            <p>Programmable lab devices execute within their declared limits</p>
          </div>
          <div className="ssk-flow__tier ssk-flow__tier--thin">
            <span className="ssk-flow__meta">gated</span>
            <p>Irreversible steps stop for human approval</p>
          </div>
        </div>
        <div className="ssk-flow__box ssk-flow__box--loop">Every device action logged against the plan</div>
      </div>
      <ChipRow chips={["Model-agnostic", "MCP-compatible (Anthropic-stated)", "Research preview"]} />
    </div>
  );
}

export function EvidenceClipDiagram() {
  return (
    <div className="ssk-diagram ssk-diagram--flow">
      <div className="ssk-plugin-flow">
        <div className="ssk-flow__box">One permissioned recording + one narrow question</div>
        <div className="ssk-flow__hub">
          Evidence search — a supported video-analysis model returns candidate windows, inspected through frames,
          audio and transcript
        </div>
        <div className="ssk-flow__tiers">
          <div className="ssk-flow__tier ssk-flow__tier--thick">
            <span className="ssk-flow__meta">evidence found</span>
            <p>Short explanation + timestamps; the player opens at each cited segment for review</p>
          </div>
          <div className="ssk-flow__tier ssk-flow__tier--thin">
            <span className="ssk-flow__meta">evidence missing</span>
            <p>An explicit “not found” outcome — no claim without a supporting segment</p>
          </div>
        </div>
        <div className="ssk-flow__box ssk-flow__box--loop">
          Every run logged: model version, prompt, request settings, billed usage and output
        </div>
      </div>
      <ChipRow chips={["Evidence contract", "Citation correctness scored", "Proposed concept"]} />
    </div>
  );
}

function SequenceArrow() {
  return (
    <p className="ssk-sequence__arrow" aria-hidden="true">
      ↓
    </p>
  );
}

/**
 * A vertical, arbitrary-length step flow — the shape the source manifests already
 * draw their diagrams in ("A ↓ B ↓ C"). Unlike the fixed five-stage pipeline or the
 * hub-and-two-tiers flow, this has no hardcoded stage count, so it fits any process
 * length without a bespoke layout per diagram, and stays a single-column stack at
 * every viewport width (no desktop-only column overrides to keep in sync).
 */
function SequenceDiagram({
  steps,
  branch,
}: {
  steps: string[];
  branch?: { afterIndex: number; paths: string[] };
}) {
  return (
    <div className="ssk-diagram ssk-sequence">
      {steps.map((step, index) => (
        <div key={step}>
          <div className="ssk-sequence__step">{step}</div>
          {index < steps.length - 1 ? <SequenceArrow /> : null}
          {branch && branch.afterIndex === index ? (
            <>
              <div className="ssk-sequence__paths">
                {branch.paths.map((path) => (
                  <div className="ssk-sequence__step" key={path}>
                    {path}
                  </div>
                ))}
              </div>
              <SequenceArrow />
            </>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function GovernedAccessDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "User / Organization",
        "Identity Verification",
        "Purpose / Risk Classification",
        "Model + Tool Permissions",
        "Audit Log + Evaluation",
      ]}
      branch={{
        afterIndex: 2,
        paths: ["Standard Access", "Verified Professional Access", "Human Approval Required"],
      }}
    />
  );
}

export function IncidentLoopDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Unexpected Agent Action",
        "Freeze Trace / Evidence",
        "Severity Classification",
        "Reproduce",
        "Root-Cause Investigation",
        "Mitigation",
        "Regression Test",
        "Disclosure / Escalation if required",
      ]}
    />
  );
}

export function MigrationFactoryDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Legacy System",
        "Dependency Map",
        "Migration Plan",
        "Small Agent Tasks",
        "Tests + Review",
        "Incremental Merge",
        "Performance / Regression Check",
      ]}
    />
  );
}

export function GovernedResearchAgentDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Research Goal",
        "Planner / Reasoner",
        "Policy & Identity Gate",
        "Task Router",
        "Sandboxed Tools / Data",
        "Experiment + Evaluation",
        "Independent Safety Check",
        "Human Approval",
        "Evidence-Linked Result",
        "Incident Ledger if boundaries are crossed",
      ]}
      branch={{ afterIndex: 3, paths: ["Literature Agent", "Code Agent", "Science Tool Agent"] }}
    />
  );
}

export function PrivacyAwareAgentDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "User Goal",
        "Policy + Privacy Classifier",
        "Planner",
        "Execution Router",
        "Encrypted Memory",
        "Cache / Context Optimizer",
        "Evaluator",
        "Human Approval when needed",
        "Result",
      ]}
      branch={{ afterIndex: 3, paths: ["Local Models — Private Data", "Cloud Models — Hard Reasoning"] }}
    />
  );
}

export function OperationsPlatformDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "User / Business Goal",
        "Policy & Permissions",
        "Planner",
        "Task Decomposition",
        "Model Router",
        "Tools / Browser / Code / APIs",
        "Persistent Memory + Context",
        "Evaluator / Verifier",
        "Human Approval for High-Risk Actions",
        "Action + Evidence Log",
      ]}
      branch={{ afterIndex: 4, paths: ["Reasoner", "Workhorse", "Specialist"] }}
    />
  );
}

export function WorkflowInfrastructureDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Goal",
        "Agent / Model",
        "Real Tool or Environment",
        "Action / Edit / Analysis",
        "Verification",
        "Human-Reviewed Result",
      ]}
    />
  );
}

export function ScienceAgentPatternDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Research Question",
        "LLM Orchestration",
        "Deterministic Scientific Tools",
        "Evidence",
        "Scientist Review",
      ]}
    />
  );
}

export function DefensiveRemediationDiagram() {
  return (
    <SequenceDiagram steps={["Finding", "Validation", "Proposed Fix", "Tests", "Human Review"]} />
  );
}

export function VerifiedWorkflowAgentDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "User Goal",
        "Planner",
        "Tool Selection",
        "Execution",
        "Evidence / Tests",
        "Verifier",
        "Human Review",
        "Final Action",
      ]}
    />
  );
}

export function SpecializedStackDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Frontier model — difficult reasoning",
        "Fast model — routine execution",
        "Decision model — routing and control",
        "Domain tools — real-world work",
        "Monitoring and provenance — around the entire system",
      ]}
    />
  );
}

export function AgentApprovalFlowDiagram() {
  return <SequenceDiagram steps={["Request", "Plan", "Tools", "Evaluation", "Human approval"]} />;
}

export function TaskMatchedCodingDiagram() {
  return (
    <SequenceDiagram
      steps={["Task classifier", "Tests"]}
      branch={{
        afterIndex: 0,
        paths: ["MAI Code 2 Flash — routine edits and explanations", "MAI Code 2 — complex, multi-file work"],
      }}
    />
  );
}

export function AgentEvalLoopDiagram() {
  return (
    <SequenceDiagram
      steps={["Test suite", "Agent run", "Trace of the result and the path", "Expected vs observed", "Before / after comparison"]}
    />
  );
}

export function InteractiveWorldFlowDiagram() {
  return (
    <SequenceDiagram
      steps={["Prompt or reference image", "Generated world state", "Interactive controls", "Real-time edits + native audio"]}
    />
  );
}

export function GroundedBriefingDiagram() {
  return (
    <SequenceDiagram
      steps={["Documents + tables + media", "Model", "Answer with citations", "Human check"]}
    />
  );
}

export function ChipDesignLoopDiagram() {
  return (
    <SequenceDiagram
      steps={["Specification", "Candidate RTL", "Simulation", "Formal / equivalence checks", "Engineer review"]}
    />
  );
}

export function WorkingSystemDiagram() {
  return <SequenceDiagram steps={["Model", "Tool use", "Evidence", "Action"]} />;
}

export function AgentGovernanceDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Discover agents — Microsoft, connected platforms, local and shadow",
        "Register with an Entra Agent ID",
        "Dynamic agent risk view (preview)",
        "Admin, security and compliance controls",
      ]}
    />
  );
}

// December 8–14, 2026 (Weekly No. 18): conceptual workflows from the edition's
// visual manifest. They describe how a reader might use or evaluate each release,
// not any vendor's internal architecture.

export function MediaInspectionDiagram() {
  return <SequenceDiagram steps={["Screen recording or audio", "Inspection — locate the relevant segment", "Evidence — timestamp checked by a person"]} />;
}

export function ObjectEditCompareDiagram() {
  return (
    <SequenceDiagram
      steps={["Source image", "Selected object (mask)", "Edit only that object", "Compare — count unintended changes outside the mask"]}
    />
  );
}

export function TaskRouterCheckDiagram() {
  return (
    <SequenceDiagram
      steps={["Task", "Router", "Check — correct? retries? cost per correct result"]}
      branch={{ afterIndex: 1, paths: ["Smaller model — routine tasks", "Larger model — escalated tasks"] }}
    />
  );
}

export function SpeechDualPathDiagram() {
  return (
    <SequenceDiagram
      steps={["Audio + custom terms", "Text — measure WER, term recall, partial-result delay"]}
      branch={{ afterIndex: 0, paths: ["Streaming — Gemini Transcribe Live 1", "Batch — Gemini Transcribe 1"] }}
    />
  );
}

export function SemanticRankingDiagram() {
  return (
    <SequenceDiagram
      steps={["Query", "Embedding", "Ranking by conceptual relevance", "Citations verified independently"]}
    />
  );
}

export function ConfidenceTiersDiagram() {
  return (
    <SequenceDiagram
      steps={["Fictional candidate interactions", "Model ranks candidates with confidence", "Expert review and experiments decide"]}
      branch={{ afterIndex: 1, paths: ["Higher-confidence tier — review first", "Middle tier — review later", "Lower tier — deprioritise"] }}
    />
  );
}

export function OfflineNetworkSimDiagram() {
  return (
    <SequenceDiagram
      steps={["Fictional road network (traffic analogy)", "Simulated congestion scenario", "Proposed rerouting", "Evaluate feasibility and constraint violations — offline only"]}
    />
  );
}

export function VoyagerEvalDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Access program — partner collaboration, not a public API",
        "Agreed task",
        "Candidate result",
        "Tests and review",
        "Documented evidence",
      ]}
    />
  );
}

export function DuplexOverlapDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Fictional conversation step (not measured latency)",
        "Turn-based: user finishes, then the assistant replies",
        "Simultaneous: assistant can listen while speaking",
        "Late user correction observed",
        "Model may still misunderstand the correction",
      ]}
    />
  );
}

export function LyriaEditLoopDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Timestamped musical outline",
        "Render sound",
        "Change one instrument layer or section",
        "Keep the regions that should stay the same",
        "Listen and compare — continuity is not guaranteed",
      ]}
    />
  );
}

export function MhsAuthorizeDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Authorization card — proposed action",
        "Policy check",
        "Device constraints and interlocks",
        "Mock result — illustrative only, no real device",
      ]}
    />
  );
}

export function ConjectureEvidenceDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Fictional classroom claim",
        "Observation",
        "Candidate explanation",
        "Independently replicated result",
        "Match the claim to the strength of the evidence",
      ]}
    />
  );
}

export function OpenWeightFitDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Read total parameters, not only active parameters",
        "Raw weights = total B × bits ÷ 8, in decimal GB",
        "Compare with the device budget",
        "Treat the result as a lower bound — KV cache, encoders and buffers still apply",
      ]}
    />
  );
}

export function CostPerSuccessDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Fictional batch cost (numerator)",
        "Verified successful tasks (denominator)",
        "Cost per successful task = total batch cost ÷ verified successes",
        "Judge useful completed work, not token count alone",
      ]}
    />
  );
}

export function MotionControlLoopDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Observe",
        "Plan",
        "Act within constraints",
        "Check evidence",
        "Revise or escalate",
      ]}
    />
  );
}

export function LoopDepthDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Token",
        "Input block — 14 layers, runs once",
        "Shared block — 24 layers, runs one to four times with the same weights",
        "Output block — 14 layers, runs once",
        "Next token",
      ]}
    />
  );
}

export function OfficeAgentGateDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Document",
        "Proposed action",
        "Approval",
        "Logged outcome",
      ]}
      branch={{
        afterIndex: 2,
        paths: [
          "Approved — act, then verify the result",
          "Denied — stop, change nothing",
        ],
      }}
    />
  );
}

export function EvidenceWorkflowDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Your question",
        "A person checks the source or the match",
      ]}
      branch={{
        afterIndex: 0,
        paths: [
          "Ling — image, text or video goes to the selected experts, which write a candidate response",
          "DeepSeek Search API — a query image or text retrieves existing images that may match",
        ],
      }}
    />
  );
}

export function SceneMemoryDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Several camera views",
        "One shared scene memory",
        "Check each task on scenes it has not seen",
      ]}
      branch={{
        afterIndex: 1,
        paths: [
          "Reconstruction",
          "Tracking",
          "Grounding",
          "Navigation",
          "Novel views",
        ],
      }}
    />
  );
}

export function DefensiveScopeDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Security request",
        "Policy check",
        "Record the decision and its scope",
      ]}
      branch={{
        afterIndex: 1,
        paths: [
          "Authorized defensive work — bounded support, then a qualified reviewer approves any real change",
          "Harmful request — refused",
        ],
      }}
    />
  );
}

export function ProofReviewDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Dated preprint — these manuscripts are here",
        "Identify the exact theorem and its assumptions",
        "Independent review",
        "Cite it only with its version and its review status",
      ]}
      branch={{
        afterIndex: 2,
        paths: [
          "Validated",
          "Unresolved",
          "Rejected",
        ],
      }}
    />
  );
}

export function AgentOversightDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Authorized task",
        "Scoped tool",
        "Action log",
        "Independent check",
        "Unauthorized successes do not count as passes",
      ]}
      branch={{
        afterIndex: 3,
        paths: [
          "Recover",
          "Stop",
          "Continue",
        ],
      }}
    />
  );
}

export function SoundCueSheetDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Original cue sheet — scene, start, duration, purpose",
        "Newly generated sound, one layer at a time",
        "Project timeline",
        "Listen and check — loudness, clarity, rights, captions",
      ]}
    />
  );
}

export function WorldTurnsDiagram() {
  return (
    <SequenceDiagram
      steps={[
        "Input action",
        "Generated scene",
        "Observe — did it follow, and did objects stay put?",
        "Next action",
      ]}
    />
  );
}

const diagrams = {
  "qwen-moe": QwenMoeDiagram,
  "mai-thinking": MaiThinkingDiagram,
  "nvidia-switchyard": NvidiaSwitchyardDiagram,
  "openai-daybreak": OpenaiDaybreakDiagram,
  "tiered-ops": TieredOpsDiagram,
  "weathernext-ensemble": WeathernextEnsembleDiagram,
  "agent-plugins": AgentPluginsDiagram,
  "policy-gate": PolicyGateDiagram,
  "spade-loop": SpadeLoopDiagram,
  "biomarker-agents": BiomarkerAgentsDiagram,
  "agentic-search": AgenticSearchDiagram,
  "mhs-bridge": MhsBridgeDiagram,
  "evidence-clip": EvidenceClipDiagram,
  "governed-access": GovernedAccessDiagram,
  "incident-loop": IncidentLoopDiagram,
  "migration-factory": MigrationFactoryDiagram,
  "governed-research-agent": GovernedResearchAgentDiagram,
  "privacy-aware-agent": PrivacyAwareAgentDiagram,
  "operations-platform": OperationsPlatformDiagram,
  "workflow-infrastructure": WorkflowInfrastructureDiagram,
  "science-agent-pattern": ScienceAgentPatternDiagram,
  "defensive-remediation": DefensiveRemediationDiagram,
  "verified-workflow-agent": VerifiedWorkflowAgentDiagram,
  "specialized-stack": SpecializedStackDiagram,
  "agent-approval-flow": AgentApprovalFlowDiagram,
  "task-matched-coding": TaskMatchedCodingDiagram,
  "agent-eval-loop": AgentEvalLoopDiagram,
  "interactive-world-flow": InteractiveWorldFlowDiagram,
  "grounded-briefing": GroundedBriefingDiagram,
  "chip-design-loop": ChipDesignLoopDiagram,
  "working-system": WorkingSystemDiagram,
  "agent-governance": AgentGovernanceDiagram,
  "media-inspection": MediaInspectionDiagram,
  "object-edit-compare": ObjectEditCompareDiagram,
  "task-router-check": TaskRouterCheckDiagram,
  "speech-dual-path": SpeechDualPathDiagram,
  "semantic-ranking": SemanticRankingDiagram,
  "confidence-tiers": ConfidenceTiersDiagram,
  "offline-network-sim": OfflineNetworkSimDiagram,
  "voyager-eval": VoyagerEvalDiagram,
  "duplex-overlap": DuplexOverlapDiagram,
  "lyria-edit-loop": LyriaEditLoopDiagram,
  "mhs-authorize": MhsAuthorizeDiagram,
  "conjecture-evidence": ConjectureEvidenceDiagram,
  "open-weight-fit": OpenWeightFitDiagram,
  "cost-per-success": CostPerSuccessDiagram,
  "motion-control-loop": MotionControlLoopDiagram,
  "loop-depth": LoopDepthDiagram,
  "office-agent-gate": OfficeAgentGateDiagram,
  "evidence-workflow": EvidenceWorkflowDiagram,
  "scene-memory": SceneMemoryDiagram,
  "defensive-scope": DefensiveScopeDiagram,
  "proof-review": ProofReviewDiagram,
  "agent-oversight": AgentOversightDiagram,
  "sound-cue-sheet": SoundCueSheetDiagram,
  "world-turns": WorldTurnsDiagram,
} satisfies Record<CodedDiagramId, () => ReactElement>;

export function CodedDiagram({ id, caption }: { id: CodedDiagramId; caption: string }) {
  const Diagram = diagrams[id];
  return (
    <figure className="ssk-figure">
      <Diagram />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
