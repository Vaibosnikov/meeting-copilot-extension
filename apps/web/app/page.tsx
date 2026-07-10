async function getHealth() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000"}/health`,
      { cache: "no-store" }
    )
    if (!res.ok) return "API unavailable"
    const data = await res.json()
    return data.status ?? "unknown"
  } catch {
    return "offline"
  }
}

export default async function HomePage() {
  const health = await getHealth()

  return (
    <main style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
      <h1>Meeting Copilot</h1>
      <p>Azure-first meeting copilot scaffold.</p>
      <p>API status: {health}</p>
    </main>
  )
}