import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/', label: 'Accounts', end: true },
  { to: '/deposit', label: 'Deposit', end: false },
  { to: '/withdraw', label: 'Withdraw', end: false },
  { to: '/transfer', label: 'Transfer', end: false },
];

export function Layout() {
  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-inner container">
          <NavLink to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">
              🏦
            </span>
            <span>Bank Harness</span>
          </NavLink>
          <nav className="nav">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `nav__link${isActive ? ' nav__link--active' : ''}`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink to="/accounts/new" className="btn btn--primary btn--sm">
              + New account
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="app__main container">
        <Outlet />
      </main>
      <footer className="app__footer container">
        <span>Bank Harness front end · talks to the bank-harness API</span>
      </footer>
    </div>
  );
}
