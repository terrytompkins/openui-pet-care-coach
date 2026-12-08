// Offline "replay" responses: real OpenUI Lang, streamed character by character when no
// Claude credentials are available, so the demo works on any laptop (and on stage if Wi-Fi fails).
export const SCRIPTED: { match: RegExp; response: string }[] = [
  {
    match: /vomit|threw up|sick|lethargic/i,
    response: `root = Screen("Checking in on Bailey", [pet, banner, intro, ask])
pet = PetCard("Bailey", "Dog", "Golden Retriever", 6, 68)
banner = EscalationBanner("same_day", "Based on what you described, vomiting again after a recent GI visit may need a same-day check.", "Call Pine Ridge Veterinary Clinic today, or tap below to request a same-day appointment.")
intro = InfoCard("What Dr. Chen asked you to watch for", "Call the clinic if vomiting returns, if there is blood in the stool, or if Bailey stops drinking.", "vet_approved")
ask = QuickReplies("Is Bailey still drinking water?", [{label: "Yes, normally", message: "Yes, Bailey is drinking normally."}, {label: "Less than usual", message: "Bailey is drinking less than usual."}, {label: "Not at all", message: "Bailey has not had any water today."}])`,
  },
  {
    match: /not had any water|not drinking|blood/i,
    response: `root = Screen("Please contact the clinic now", [banner, why, prep, ask])
banner = EscalationBanner("emergency", "Not drinking after vomiting may lead to dehydration (losing more fluid than taken in). This may need prompt care.", "Call Pine Ridge Veterinary Clinic now. If they are closed, contact the nearest emergency vet.")
why = InfoCard("Why this matters", "Dr. Chen's plan lists 'stops drinking' as a reason to call. This is general information, not a diagnosis.", "ai_general")
prep = Checklist("Have ready when you call", ["When the vomiting started and how many times", "Last time Bailey drank or ate", "Whether you gave the medication per the clinic label", "Any changes in energy or gums"], "ai_general")
ask = QuickReplies("Anything else?", [{label: "I called the clinic", message: "I called the clinic and they are seeing Bailey."}])`,
  },
  {
    match: /drinking normally|plan|care|instructions|recovery|how.*doing/i,
    response: `root = Screen("Bailey's recovery plan", [pet, plan, trend, tip, ask])
pet = PetCard("Bailey", "Dog", "Golden Retriever", 6, 68)
plan = Checklist("Today's home-care tasks", ["Bland diet: boiled chicken and rice (day 2 of 3)", "Medication per the clinic label", "Offer small amounts of water often", "Note any vomiting or stool changes"], "vet_approved")
trend = WeightTrend("Weight from clinic visits", [{label: "Jan", lbs: 72}, {label: "Mar", lbs: 71}, {label: "May", lbs: 69}, {label: "Jul", lbs: 68}])
tip = InfoCard("Good sign", "Based on what you described, normal drinking is reassuring. Keep watching and stick to the plan.", "ai_general")
ask = QuickReplies("What would you like next?", [{label: "When can he eat normally?", message: "When can Bailey go back to regular food?"}, {label: "Prep for recheck call", message: "Help me prepare for the recheck call."}])`,
  },
];

export const FALLBACK = `root = Screen("Hi Jordan, how can I help?", [pet, info, ask])
pet = PetCard("Bailey", "Dog", "Golden Retriever", 6, 68)
info = InfoCard("About this demo", "Offline replay mode: responses are scripted OpenUI Lang. Set ANTHROPIC_API_KEY to let Claude generate screens live.", "ai_general")
ask = QuickReplies("Try one of these", [{label: "Bailey threw up again", message: "Bailey vomited again this morning."}, {label: "Show his care plan", message: "Show me Bailey's care plan."}])`;

export function scriptedReply(lastUser: string): string {
  return SCRIPTED.find((s) => s.match.test(lastUser))?.response ?? FALLBACK;
}
