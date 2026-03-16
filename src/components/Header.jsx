export default function Header({ view, setView, data, personalityData, darkMode, setDarkMode }) {
  const hasData = data || personalityData;

  const navItems = [
    { key: 'upload', label: 'Upload', icon: '📁', enabled: true },
    { key: 'results', label: 'Reports', icon: '📊', enabled: !!hasData },
    { key: 'interactive', label: 'Interactive', icon: '⚡', enabled: !!hasData },
  ];

  return (
    <header className="no-print sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Level Up" className="h-10 w-auto" />
          <div className="leading-tight">
            <h1 className="text-base font-extrabold text-[var(--text-primary)]">Level Up</h1>
            <p className="text-[10px] text-[var(--muted)] font-medium">Game-Based Assessment Platform</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-full">
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => item.enabled && setView(item.key)}
              disabled={!item.enabled}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                view === item.key
                  ? 'bg-[var(--brand)] text-white shadow-md'
                  : item.enabled
                    ? 'text-[var(--muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)]'
                    : 'text-[var(--muted)] opacity-40 cursor-not-allowed'
              }`}
            >
              <span>{item.icon}</span> {item.label}
            </button>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors"
            title={darkMode ? 'Light mode' : 'Dark mode'}
          >
            {darkMode ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          {/* Brand badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]">
            <img src="/logo.png" alt="" className="h-5 w-auto" />
            <span className="text-[10px] font-bold text-[var(--muted)]">Anvensana</span>
          </div>
        </div>
      </div>
    </header>
  );
}
