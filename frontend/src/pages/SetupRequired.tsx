import Logo from '../components/Logo'

export default function SetupRequired() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-ink px-6 py-10 safe-top safe-bottom">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-card p-6">
        <Logo className="w-10 h-10 mb-3" variant="dark" />
        <h1 className="text-lg font-display font-bold text-brand-rose mb-2">Setup needed: missing .env file</h1>
        <p className="text-sm text-brand-slate mb-4">
          This app needs your Supabase project keys before it can run.
        </p>
        <ol className="text-sm text-gray-700 list-decimal list-inside space-y-2 mb-4">
          <li>
            In the <code className="bg-gray-100 px-1 rounded">frontend/</code> folder, copy{' '}
            <code className="bg-gray-100 px-1 rounded">.env.example</code> to{' '}
            <code className="bg-gray-100 px-1 rounded">.env</code>
          </li>
          <li>
            Open your Supabase project → <b>Project Settings → API</b>
          </li>
          <li>
            Paste your <b>Project URL</b> into <code className="bg-gray-100 px-1 rounded">VITE_SUPABASE_URL</code>
          </li>
          <li>
            Paste your <b>anon public key</b> into{' '}
            <code className="bg-gray-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code>
          </li>
          <li>Stop the dev server and run <code className="bg-gray-100 px-1 rounded">npm run dev</code> again</li>
        </ol>
        <p className="text-xs text-gray-400">
          (Env vars are only read when the dev server starts, so a browser refresh alone won't pick up
          changes to .env.)
        </p>
      </div>
    </div>
  )
}
