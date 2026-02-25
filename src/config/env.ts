export function getApiKey(): string {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    throw new Error(
      'Missing ANTHROPIC_API_KEY environment variable.\n' +
      'Set it with: export ANTHROPIC_API_KEY=sk-ant-...'
    );
  }
  return key;
}
