export default function Sidebar({ items, visitedSections, onNavigate }) {
  return (
    <aside className="sidebar">
      <p className="sidebarTitle">Sections</p>
      <ul className="navList">
        {items.map((item, idx) => {
          const isActive = visitedSections.includes(item.id)
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`navItem ${isActive ? 'navItemActive' : ''}`}
                onClick={() => onNavigate(idx)}
              >
                <span className="bullet" aria-hidden="true" />
                <span className="navLabel">{item.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

