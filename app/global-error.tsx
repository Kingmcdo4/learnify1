'use client';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div>
          <h1>Something went wrong</h1>
          <button onClick={reset} style={{ marginTop: 16, padding: '12px 24px', borderRadius: 16, background: '#5B4BFF', color: '#fff', border: 0, fontWeight: 600 }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
