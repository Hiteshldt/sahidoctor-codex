/**
 * Free models only: "openrouter/free" (auto-picks a free model) or an id ending in ":free".
 * A paid model needs OPENROUTER_ALLOW_PAID=1, so a public deployment can never spend money by mistake.
 */
export function openRouterModel(env: Record<string, string | undefined> = process.env): string {
  const m = env.OPENROUTER_MODEL?.trim() || 'openrouter/free';
  const free = m === 'openrouter/free' || m.endsWith(':free');
  return free || env.OPENROUTER_ALLOW_PAID === '1' ? m : 'openrouter/free';
}
