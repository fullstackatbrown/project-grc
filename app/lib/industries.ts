// The view only needs this field, not a separate Industry database model.
export type ClientIndustry = { industry?: string | null };

const industryIcons = new Map([
  ["Education", "🎓"],
  ["Environment", "🌿"],
  ["Food & Hunger", "🍽️"],
  ["Healthcare", "🏥"],
  ["Arts & Culture", "🎨"],
  ["Housing", "🏠"],
  ["Economic Dev.", "📈"],
  ["Youth Services", "👦"],
  ["Animal Welfare", "🐾"],
  ["Technology", "💻"],
  ["Human Rights", "⚖️"],
  ["Other", "🌐"],
]);

// Adapted from renderIndustries() in the GRC dashboard reference.
// Count every client, regardless of project status, in first-seen sector order.
export function summarizeIndustries(clients: readonly ClientIndustry[]) {
  const counts = new Map<string, number>();

  for (const client of clients) {
    const industry = client.industry?.trim();
    if (!industry) continue;
    counts.set(industry, (counts.get(industry) ?? 0) + 1);
  }

  return Array.from(counts, ([name, count]) => ({
    name,
    count,
    icon: industryIcons.get(name) ?? "🌐",
  }));
}
