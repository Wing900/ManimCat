// Keep CLI probes free of server imports (Redis and queue workers start on import).
if (process.argv[2] === '--check-model') {
  await import('../check-model')
} else if (process.argv[2] === '--health') {
  const response = await fetch(`http://127.0.0.1:${process.env.PORT || 7860}/health`, {
    signal: AbortSignal.timeout(5000)
  })
  if (!response.ok || (await response.json() as { status?: string }).status !== 'ok') process.exit(1)
} else {
  await import('../../src/server')
}
