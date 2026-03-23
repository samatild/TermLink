'use client';

const navItems = [
  {
    label: 'PROJECTS',
    href: '#projects',
    icon: '▣',
  },
  {
    label: 'GITHUB',
    href: 'https://github.com/samuelmatildes',
    external: true,
    icon: '⌥',
  },
  {
    label: 'KB DOCS',
    href: '#kb',
    icon: '◈',
  },
  {
    label: 'LINKEDIN',
    href: 'https://linkedin.com/in/samuelmatildes',
    external: true,
    icon: '◉',
  },
];

export default function IconSection() {
  return (
    <div>
      {/* Horizontal nav */}
      <div style={{
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap',
        justifyContent: 'center',
      }}>
        {navItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            title={item.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              border: '1px solid #00ff4130',
              background: 'rgba(0, 10, 0, 0.8)',
              fontFamily: "'VT323', monospace",
              fontSize: '15px',
              color: '#00dd38',
              textDecoration: 'none',
              letterSpacing: '1px',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(0, 255, 65, 0.12)';
              e.currentTarget.style.borderColor = '#00ff4160';
              e.currentTarget.style.color = '#00ff41';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(0, 10, 0, 0.8)';
              e.currentTarget.style.borderColor = '#00ff4130';
              e.currentTarget.style.color = '#00dd38';
            }}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noopener noreferrer' : undefined}
          >
            <span style={{ fontSize: '16px' }}>{item.icon}</span>
            <span>{item.label}</span>
          </a>
        ))}
      </div>

      {/* Email at bottom */}
      <div style={{
        marginTop: '14px',
        paddingTop: '10px',
        borderTop: '1px solid #00ff4120',
        textAlign: 'center',
        fontFamily: "'VT323', monospace",
        fontSize: '14px',
        color: '#00dd3860',
        letterSpacing: '1px',
      }}>
        <a
          href="mailto:samuel@matildes.dev"
          style={{ color: '#00dd3860', textDecoration: 'none' }}
        >
          samuel@matildes.dev
        </a>
      </div>
    </div>
  );
}
