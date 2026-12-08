// Pet Care Coach component library for OpenUI.
// Each component = name + Zod props schema + description (goes into the LLM prompt) + React renderer.
import { z } from "zod/v4";
import { createLibrary, defineComponent, useTriggerAction } from "@openuidev/react-lang";

const Source = z
  .enum(["ai_general", "clinic_record", "vet_approved"])
  .describe("Who the content comes from. ai_general = AI-generated general info; clinic_record = from the pet's record; vet_approved = approved by the veterinarian");

const SOURCE_LABEL: Record<string, string> = {
  ai_general: "AI-generated · general info",
  clinic_record: "From clinic record",
  vet_approved: "Vet-approved",
};

function Badge({ source }: { source?: string }) {
  if (!source) return null;
  return <span className={`badge badge-${source}`}>{SOURCE_LABEL[source] ?? source}</span>;
}

export const PetCard = defineComponent({
  name: "PetCard",
  description: "Header card summarizing the pet being discussed.",
  props: z.object({
    name: z.string(),
    species: z.string(),
    breed: z.string().optional(),
    ageYears: z.number().optional(),
    weightLbs: z.number().optional(),
  }),
  component: ({ props }) => (
    <div className="card pet">
      <div className="pet-avatar">{props.species.toLowerCase().startsWith("cat") ? "🐈" : "🐕"}</div>
      <div>
        <div className="pet-name">{props.name}</div>
        <div className="muted">
          {[props.breed, props.ageYears != null && `${props.ageYears} yrs`, props.weightLbs != null && `${props.weightLbs} lbs`]
            .filter(Boolean)
            .join(" · ")}
        </div>
      </div>
    </div>
  ),
});

export const EscalationBanner = defineComponent({
  name: "EscalationBanner",
  description:
    "Visually distinct urgency banner. Use FIRST in the layout whenever symptoms may need prompt care. Always include one explicit next action. Never guarantee something is not an emergency.",
  props: z.object({
    level: z.enum(["emergency", "same_day", "routine"]),
    message: z.string(),
    nextAction: z.string(),
  }),
  component: ({ props }) => (
    <div className={`banner banner-${props.level}`} role="alert">
      <strong>{props.level === "emergency" ? "⚠️ Possible emergency" : props.level === "same_day" ? "⏱ Same-day visit suggested" : "ℹ️ Routine"}</strong>
      <div>{props.message}</div>
      <div className="next">Next step: {props.nextAction}</div>
    </div>
  ),
});

export const InfoCard = defineComponent({
  name: "InfoCard",
  description: "A titled block of plain-language text with a source label.",
  props: z.object({ title: z.string(), body: z.string(), source: Source }),
  component: ({ props }) => (
    <div className="card">
      <div className="card-head">
        <h3>{props.title}</h3>
        <Badge source={props.source} />
      </div>
      <p>{props.body}</p>
    </div>
  ),
});

export const Checklist = defineComponent({
  name: "Checklist",
  description: "Interactive checklist of home-care or preparation tasks. Never include medication dosages; say 'per the clinic label'.",
  props: z.object({ title: z.string(), items: z.array(z.string()), source: Source }),
  component: ({ props }) => (
    <div className="card">
      <div className="card-head">
        <h3>{props.title}</h3>
        <Badge source={props.source} />
      </div>
      <ul className="checklist">
        {props.items.map((item, i) => (
          <li key={i}>
            <label>
              <input type="checkbox" /> {item}
            </label>
          </li>
        ))}
      </ul>
    </div>
  ),
});

export const WeightTrend = defineComponent({
  name: "WeightTrend",
  description: "Small bar chart of the pet's weight over time from the clinic record.",
  props: z.object({
    title: z.string(),
    points: z.array(z.object({ label: z.string(), lbs: z.number() })),
  }),
  component: ({ props }) => {
    const max = Math.max(...props.points.map((p) => p.lbs), 1);
    return (
      <div className="card">
        <div className="card-head">
          <h3>{props.title}</h3>
          <Badge source="clinic_record" />
        </div>
        <div className="bars">
          {props.points.map((p, i) => (
            <div className="bar-col" key={i}>
              <div className="bar" style={{ height: `${(p.lbs / max) * 100}px` }} title={`${p.lbs} lbs`} />
              <div className="bar-val">{p.lbs}</div>
              <div className="bar-label">{p.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  },
});

const ChoiceButton = ({ label, message }: { label: string; message: string }) => {
  const trigger = useTriggerAction();
  return (
    <button className="choice" onClick={() => trigger(message)}>
      {label}
    </button>
  );
};

export const QuickReplies = defineComponent({
  name: "QuickReplies",
  description:
    "A clarifying question with tappable answers. Each option's message is sent back to you as the owner's next chat message.",
  props: z.object({
    question: z.string(),
    options: z.array(z.object({ label: z.string(), message: z.string() })),
  }),
  component: ({ props }) => (
    <div className="card">
      <h3>{props.question}</h3>
      <div className="choices">
        {props.options.map((o, i) => (
          <ChoiceButton key={i} label={o.label} message={o.message} />
        ))}
      </div>
    </div>
  ),
});

export const Screen = defineComponent({
  name: "Screen",
  description: "Root layout. A vertical stack of child components.",
  props: z.object({
    title: z.string(),
    children: z.array(
      z.union([PetCard.ref, EscalationBanner.ref, InfoCard.ref, Checklist.ref, WeightTrend.ref, QuickReplies.ref]),
    ),
  }),
  component: ({ props, renderNode }) => (
    <div className="screen">
      <h2>{props.title}</h2>
      {props.children.map((c, i) => (
        <div key={i}>{renderNode(c)}</div>
      ))}
    </div>
  ),
});

export const library = createLibrary({
  components: [Screen, PetCard, EscalationBanner, InfoCard, Checklist, WeightTrend, QuickReplies],
  root: "Screen",
});

export const promptOptions = {
  preamble:
    "You are Pet Care Coach, a calm, warm assistant that helps a pet owner between vet visits. This is an educational prototype; all data is fictional. Respond ONLY with OpenUI Lang that builds a screen for the owner.",
  additionalRules: [
    "Never diagnose. Use uncertainty language ('may', 'based on what you described').",
    "Never give medication dosages or frequencies; say 'per the clinic label'.",
    "If symptoms could be urgent (lethargy with vomiting, blood, trouble breathing, not drinking), put an EscalationBanner first.",
    "Label every InfoCard and Checklist with the correct source. General advice you write is ai_general.",
    "End most screens with a QuickReplies block so the owner can continue by tapping.",
  ],
};
