import type { ConstraintTag, GuidanceCategoryId, GuidanceItem, GuidanceSource } from "@/types";

/**
 * Educational occupational-safety guidance. Each item is general hygiene practice, not medical
 * advice. No item carries an exact citation yet: `reference` stays empty and `status` stays
 * "pending" until a team member has checked the item against a named source.
 */
const pending = (sourceType: string): GuidanceSource => ({
  sourceType,
  reference: "",
  status: "pending",
});

const REGULATOR = "National occupational safety regulator guidance on agricultural dust";
const RPE = "Regulator or standards-body guidance on respiratory protective equipment";
const FARM_SAFETY = "Agricultural extension or farm safety service publication";
const CLINICAL = "Clinical practice guideline (history-taking sections)";
const LABOUR = "Labour authority or worker-rights organisation guidance";

export const GUIDANCE_CATEGORIES: { id: GuidanceCategoryId; title: string; blurb: string }[] = [
  { id: "dust_mould", title: "Dust and mould at the source", blurb: "Keeping materials dry and dust out of the air." },
  { id: "ventilation", title: "Ventilation", blurb: "Moving air through enclosed work areas." },
  { id: "rpe", title: "Breathing protection", blurb: "Choosing, fitting and looking after masks and respirators." },
  { id: "animals", title: "Bird and animal housing", blurb: "Cleaning and handling tasks around birds and livestock." },
  { id: "practices", title: "Work practices and hygiene", blurb: "Small changes to how and when dusty jobs are done." },
  { id: "workplace", title: "Talking with your employer", blurb: "Raising concerns and sharing information." },
  { id: "care", title: "Preparing to seek care", blurb: "Getting the most from time with a healthcare professional." },
];

export const CONSTRAINT_TAGS: { id: ConstraintTag; label: string }[] = [
  { id: "low_cost", label: "Little or no money to spend" },
  { id: "no_employer_support", label: "Employer does not provide equipment" },
  { id: "job_insecurity", label: "Worried about raising concerns" },
  { id: "limited_time", label: "Hard to take time off" },
  { id: "limited_care_access", label: "Healthcare is far or costly" },
  { id: "low_control", label: "No say over tasks or ventilation" },
  { id: "language", label: "Language or reading barriers" },
];

/** Maps assessment "constraints" answers to the tags guidance is matched on. */
export const CONSTRAINT_ANSWER_TAGS: Record<string, ConstraintTag[]> = {
  ppe_cost: ["low_cost"],
  no_employer_ppe: ["no_employer_support"],
  job_fear: ["job_insecurity"],
  no_time_off: ["limited_time"],
  clinic_far: ["limited_care_access"],
  care_cost: ["limited_care_access", "low_cost"],
  language: ["language"],
  no_control: ["low_control"],
  live_on_site: ["low_control"],
};

export const GUIDANCE: GuidanceItem[] = [
  {
    id: "dry-storage",
    category: "dust_mould",
    title: "Store hay, straw and grain dry",
    body: "Material that is baled or stored damp is more likely to heat and grow mould. Keeping it dry reduces how much mould dust is released when it is later moved.",
    steps: [
      "Bale and store only when the crop is properly dry where conditions allow.",
      "Keep stacks off wet ground and under cover.",
      "Set aside visibly mouldy bales rather than shaking them out indoors.",
    ],
    worksWith: ["low_cost", "no_employer_support", "job_insecurity"],
    relatesTo: ["hay_straw", "grain", "mould"],
    source: pending(REGULATOR),
  },
  {
    id: "damp-down",
    category: "dust_mould",
    title: "Dampen dust instead of dry sweeping",
    body: "Dry sweeping and compressed air lift settled dust back into the air you breathe. Lightly wetting surfaces first, or using a suitable vacuum, keeps more of it down.",
    steps: [
      "Lightly mist floors and surfaces before cleaning.",
      "Avoid blowing dust off clothes or machinery with compressed air.",
      "Clean little and often so less dust builds up.",
    ],
    worksWith: ["low_cost", "no_employer_support", "job_insecurity", "low_control"],
    relatesTo: ["grain", "feed", "poultry", "livestock", "other_dust"],
    source: pending(REGULATOR),
  },
  {
    id: "open-outdoors",
    category: "dust_mould",
    title: "Open bales and bags outdoors where you can",
    body: "Breaking open bales or tipping feed releases a burst of dust. Doing this outside, or in the most open part of a building, lets the dust disperse.",
    steps: [
      "Open bales outside or by a large open doorway.",
      "Stand so that moving air carries dust away from your face.",
      "Keep other people out of the area until the dust has settled.",
    ],
    worksWith: ["low_cost", "no_employer_support", "job_insecurity"],
    relatesTo: ["hay_straw", "feed", "compost"],
    source: pending(FARM_SAFETY),
  },
  {
    id: "mechanise",
    category: "dust_mould",
    title: "Put distance between you and the dust",
    body: "Mechanical handling, enclosed conveyors and tractor cabs with working filters can keep a person further from where dust is released.",
    steps: [
      "Use mechanical bale handling or feed systems where they exist.",
      "Keep cab doors and windows closed during dusty jobs and maintain cab filters.",
      "Raise the option with whoever decides on equipment.",
    ],
    worksWith: [],
    relatesTo: ["hay_straw", "grain", "silage", "feed"],
    source: pending(REGULATOR),
  },
  {
    id: "natural-air",
    category: "ventilation",
    title: "Use the ventilation you already have",
    body: "Opening doors, vents and ridge openings on opposite sides of a building before dusty work starts lets air move through the space.",
    steps: [
      "Open doors and vents before starting, not after dust is in the air.",
      "Work with the air moving from behind you where possible.",
      "Leave the space to clear before going back in for other jobs.",
    ],
    worksWith: ["low_cost", "no_employer_support", "job_insecurity"],
    relatesTo: [],
    source: pending(FARM_SAFETY),
  },
  {
    id: "fans-maintained",
    category: "ventilation",
    title: "Report fans and extraction that are not working",
    body: "Mechanical ventilation only helps while it runs. Blocked inlets, broken fans and switched-off systems are worth reporting and recording.",
    steps: [
      "Note the date when ventilation is off or broken.",
      "Tell the person responsible for maintenance.",
      "Record it in your journal so the pattern is visible later.",
    ],
    worksWith: ["low_cost", "low_control"],
    relatesTo: ["poultry", "livestock", "grain"],
    source: pending(REGULATOR),
  },
  {
    id: "enclosed-spaces",
    category: "ventilation",
    title: "Treat silos and enclosed stores as higher-concern spaces",
    body: "Enclosed stores can hold dust and gases with very little air movement. They usually call for specific workplace procedures rather than individual judgement.",
    steps: [
      "Ask what the site procedure is before entering a silo, bin or sealed store.",
      "Do not enter alone.",
      "If no procedure exists, record that as missing information to raise.",
    ],
    worksWith: ["low_cost"],
    relatesTo: ["grain", "silage"],
    source: pending(REGULATOR),
  },
  {
    id: "rpe-right-type",
    category: "rpe",
    title: "Check what your mask is rated for",
    body: "Cloth coverings and unrated nuisance-dust masks are not designed to filter fine organic dust. Rated respirators carry a marking that shows the standard they meet.",
    steps: [
      "Look for a rating printed on the mask or its packaging.",
      "If you cannot find one, note the type in your assessment as unknown.",
      "Ask your employer or supplier which rating the task calls for.",
    ],
    worksWith: ["low_cost", "job_insecurity"],
    relatesTo: [],
    source: pending(RPE),
  },
  {
    id: "rpe-fit",
    category: "rpe",
    title: "A respirator has to seal to work",
    body: "Tight-fitting respirators rely on a seal against the skin. Facial hair, the wrong size, or a worn strap can let unfiltered air in around the edges.",
    steps: [
      "Ask whether fit testing is available through your employer.",
      "Check the seal each time you put the respirator on, following the maker's instructions.",
      "If a tight-fitting mask cannot seal on your face, ask about loose-fitting powered options.",
    ],
    worksWith: ["job_insecurity"],
    relatesTo: [],
    source: pending(RPE),
  },
  {
    id: "rpe-care",
    category: "rpe",
    title: "Replace and store protection properly",
    body: "Disposable respirators and filters have a limited working life. Damp, damaged or clogged protection does not perform as intended.",
    steps: [
      "Replace disposables as the maker advises, and sooner if damaged or hard to breathe through.",
      "Store reusable masks clean and dry, away from dust.",
      "Keep a note of when filters were last changed.",
    ],
    worksWith: ["job_insecurity"],
    relatesTo: [],
    source: pending(RPE),
  },
  {
    id: "rpe-last-line",
    category: "rpe",
    title: "Protection is the last line, not the first",
    body: "Breathing protection sits alongside drier storage, less dust at the source and better ventilation. Where equipment is out of reach, the source and ventilation steps still apply.",
    steps: [
      "Start with the no-cost dust and ventilation steps.",
      "Save any protection you do have for the dustiest jobs.",
      "Record in your journal which jobs were done without protection.",
    ],
    worksWith: ["low_cost", "no_employer_support", "job_insecurity", "low_control"],
    relatesTo: [],
    source: pending(REGULATOR),
  },
  {
    id: "bird-cleaning",
    category: "animals",
    title: "Clean bird housing in ways that raise less dust",
    body: "Dried droppings, feather dust and litter become airborne when disturbed. Dampening before scraping and avoiding dry brushing keeps more of it out of the air.",
    steps: [
      "Lightly dampen droppings and litter before removing them.",
      "Ventilate the shed or loft before and during cleaning.",
      "Change out of dusty clothes before going indoors at home.",
    ],
    worksWith: ["low_cost", "no_employer_support", "job_insecurity"],
    relatesTo: ["poultry", "other_birds"],
    source: pending(FARM_SAFETY),
  },
  {
    id: "bedding-handling",
    category: "animals",
    title: "Spread bedding and feed with the least handling",
    body: "Shaking out straw and tipping feed by hand in a closed barn puts dust at face height. Fewer, gentler handling steps release less.",
    steps: [
      "Spread bedding while animals and other workers are out of the building where practical.",
      "Lower material into place rather than throwing it.",
      "Open the building up while bedding down.",
    ],
    worksWith: ["low_cost", "no_employer_support", "job_insecurity"],
    relatesTo: ["livestock", "hay_straw", "feed"],
    source: pending(FARM_SAFETY),
  },
  {
    id: "home-carryover",
    category: "practices",
    title: "Keep work dust out of living space",
    body: "Dust carried on clothes, boots and hair can follow you home, which matters most when you live on or beside the worksite.",
    steps: [
      "Keep work clothes and boots outside sleeping and eating areas.",
      "Wash hands and face before eating and after dusty jobs.",
      "Wash work clothes separately where you can.",
    ],
    worksWith: ["low_cost", "no_employer_support", "job_insecurity", "low_control"],
    relatesTo: [],
    source: pending(FARM_SAFETY),
  },
  {
    id: "task-timing",
    category: "practices",
    title: "Plan the dustiest jobs",
    body: "Short, planned dusty jobs with a break in clean air afterwards mean less time spent in the worst conditions than long unplanned ones.",
    steps: [
      "Group dusty jobs together rather than spreading them through the day.",
      "Rotate dusty tasks between people where the team allows.",
      "Take breaks outside or in a clean area.",
    ],
    worksWith: ["low_cost", "no_employer_support"],
    relatesTo: [],
    source: pending(FARM_SAFETY),
  },
  {
    id: "keep-record",
    category: "practices",
    title: "Keep a dated record",
    body: "A simple dated record of what you worked with and how you felt is easier to share than memory, whether with an employer or a healthcare professional.",
    steps: [
      "Use the journal on the days you work with dusty materials.",
      "Record days with no symptoms as well as days with them.",
      "Note changes at work, such as a new store or a broken fan.",
    ],
    worksWith: ["low_cost", "no_employer_support", "job_insecurity", "limited_time", "limited_care_access", "low_control"],
    relatesTo: [],
    source: pending(CLINICAL),
  },
  {
    id: "raise-concern",
    category: "workplace",
    title: "Raise concerns in a specific, practical way",
    body: "A specific request about one task or one piece of equipment is often easier for an employer to act on than a general worry.",
    steps: [
      "Describe the task, the place and what you noticed.",
      "Suggest one practical change, such as opening a store before entry.",
      "Raise it together with co-workers if that feels safer.",
    ],
    worksWith: ["low_cost", "no_employer_support", "low_control"],
    relatesTo: [],
    source: pending(LABOUR),
  },
  {
    id: "know-duties",
    category: "workplace",
    title: "Find out what employers are expected to provide locally",
    body: "Rules on dust control and protective equipment differ between countries and regions. Local labour authorities, unions and farm worker organisations can explain what applies where you work.",
    steps: [
      "Look for a local labour inspectorate, union or worker advice service.",
      "Ask whether advice is free and confidential.",
      "Ask whether information is available in your language.",
    ],
    worksWith: ["low_cost", "no_employer_support", "job_insecurity", "language", "low_control"],
    relatesTo: [],
    source: pending(LABOUR),
  },
  {
    id: "confidential-advice",
    category: "workplace",
    title: "Seek advice without involving your employer first",
    body: "If raising a concern directly feels risky, independent advice services can often talk through options before anything is said at work.",
    steps: [
      "Contact a worker advice service, union or community organisation.",
      "Ask how your details are kept private.",
      "Bring your journal so you can describe conditions accurately.",
    ],
    worksWith: ["low_cost", "job_insecurity", "language"],
    relatesTo: [],
    source: pending(LABOUR),
  },
  {
    id: "tell-work-history",
    category: "care",
    title: "Tell a healthcare professional about your work",
    body: "Work history is not always asked about in a short appointment. Saying what you handle, where and for how long gives the professional information they may not otherwise have.",
    steps: [
      "Print or save your handover report before the appointment.",
      "Mention birds or feather bedding at home as well as work exposures.",
      "Say whether anything changes when you are away from work.",
    ],
    worksWith: ["low_cost", "limited_time", "limited_care_access", "language"],
    relatesTo: [],
    source: pending(CLINICAL),
  },
  {
    id: "low-cost-care",
    category: "care",
    title: "Look for lower-cost and closer routes to care",
    body: "Depending on where you live, community clinics, mobile clinics, occupational health services or phone and video appointments may be available.",
    steps: [
      "Ask a local clinic, pharmacy or community organisation what exists nearby.",
      "Ask whether remote appointments are offered.",
      "Ask about interpreters if you need one.",
    ],
    worksWith: ["low_cost", "limited_time", "limited_care_access", "language"],
    relatesTo: [],
    source: pending(LABOUR),
  },
  {
    id: "urgent-help",
    category: "care",
    title: "Do not wait on this app if you feel very unwell",
    body: "AfterAir records information; it cannot assess how unwell someone is. Severe or sudden breathing difficulty needs urgent medical help through your local emergency services.",
    steps: [
      "Use local emergency services for severe or sudden breathing difficulty.",
      "Do not delay seeking care in order to complete a journal or report.",
    ],
    worksWith: ["low_cost", "limited_time", "limited_care_access", "language", "job_insecurity", "no_employer_support", "low_control"],
    relatesTo: [],
    source: pending(CLINICAL),
  },
];
