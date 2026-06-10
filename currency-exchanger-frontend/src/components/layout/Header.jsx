import { useEffect, useMemo, useRef, useState } from 'react'

const defaultNavItems = [
  { id: 'exchange', label: 'Операция' },
  { id: 'rates', label: 'Курсы' },
  { id: 'clients', label: 'Клиенты' },
  { id: 'reports', label: 'Отчёты' },
]

const defaultProfileItems = [
  { id: 'settings', label: 'Настройки' },
  { id: 'logout', label: 'Выход' },
]

export function Header({
  activeSection,
  onSelectSection,
  onProfileAction,
  userLabel = 'Оператор#2',
  navItems = defaultNavItems,
  profileItems = defaultProfileItems,
}) {
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    const onDocumentClick = (event) => {
      if (!profileRef.current?.contains(event.target)) {
        setIsProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', onDocumentClick)
    return () => document.removeEventListener('mousedown', onDocumentClick)
  }, [])

  const hasProfileMenu = useMemo(() => profileItems.length > 0, [profileItems.length])

  const handleProfileAction = (action) => {
    onProfileAction?.(action)
    setIsProfileOpen(false)
  }

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand__logo" aria-hidden="true">
          FX
        </span>
        <div>
          <p className="brand__title">Обменный пункт</p>
          <p className="brand__subtitle">Рабочее место оператора</p>
        </div>
      </div>

      <nav className="topbar__nav" aria-label="Главная навигация">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={activeSection === item.id ? 'topbar__tab topbar__tab--active' : 'topbar__tab'}
            onClick={() => onSelectSection?.(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="topbar__profile" ref={profileRef}>
        <button
          type="button"
          className="topbar__action"
          onClick={() => hasProfileMenu && setIsProfileOpen((open) => !open)}
          aria-haspopup={hasProfileMenu ? 'menu' : undefined}
          aria-expanded={hasProfileMenu ? isProfileOpen : undefined}
        >
          {userLabel}
        </button>

        {hasProfileMenu && isProfileOpen && (
          <div className="profile-menu" role="menu" aria-label="Меню пользователя">
            {profileItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="profile-menu__item"
                role="menuitem"
                onClick={() => handleProfileAction(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
