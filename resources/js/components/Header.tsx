import { logout } from '../api/auth'
import { useAction } from '../hooks/useAction'
import { Feedback } from './Feedback'

const navigation = [
    { href: '/users.html', path: '/users', label: 'Usuários' },
    { href: '/profile.html', path: '/profile', label: 'Meu perfil' },
    { href: '/photo.html', path: '/photo', label: 'Minha foto' },
    { href: '/addresses.html', path: '/addresses', label: 'Endereços' },
    { href: '/courses.html', path: '/courses', label: 'Cursos' },
    { href: '/enrollments.html', path: '/enrollments', label: 'Matrículas' },
    { href: '/search.html', path: '/search', label: 'Busca' },
    { href: '/chat.html', path: '/chat', label: 'Chat' },
]

export const Brand = () => (
    <a className="brand" href="/users.html"><span className="brand-symbol" aria-hidden="true"><i /><i /><i /></span>Portal Acadêmico</a>
)

export default function Header() {
    const { run, error, isBusy } = useAction()
    const handleLogoutClick = () => void run(logout, '', () => location.replace('/login.html?session=closed'))

    return (
        <header className="site-header">
            <div className="header-inner">
                <Brand />
                <nav className="navigation" aria-label="Navegação principal">
                    {navigation.map(({ href, path, label }) => {
                        const isCurrent = [href, path].includes(location.pathname)
                        return <a href={href} key={href} aria-current={isCurrent ? 'page' : undefined}>{label}</a>
                    })}
                </nav>
                <button type="button" className="button secondary small signout" onClick={handleLogoutClick} disabled={isBusy}>{isBusy ? 'Saindo…' : 'Sair'}</button>
            </div>
            <Feedback error={error} />
        </header>
    )
}
