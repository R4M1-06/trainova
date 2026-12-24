export function workoutSearchTerms(query, alternateQueries) {
  const primary = typeof query === "string" ? query.trim().slice(0, 80) : "";
  const alternates = (Array.isArray(alternateQueries) ? alternateQueries : [alternateQueries])
    .filter((term) => typeof term === "string")
    .map((term) => term.trim().slice(0, 80));
  return [...new Set([primary, ...alternates].filter(Boolean))];
}
