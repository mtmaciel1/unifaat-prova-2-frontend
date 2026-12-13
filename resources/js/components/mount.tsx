import type { ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { getMe } from '../api/profile'
import { useAxios } from '../hooks/useAxios'
import type { User } from '../types/User'
import { Feedback } from './Feedback'
import Header from './Header'
import '../styles.css'

type ProtectedProps = { user: User }
type ProtectedRootProps = { Page: ComponentType<ProtectedProps> }

const ProtectedRoot = ({ Page }: ProtectedRootProps) => {
    const { data: user, isLoading, error } = useAxios(getMe)
    if (!user) return <main className="container"><Feedback isLoading={isLoading} error={error} /></main>
    return <><Header /><main className="container"><Page user={user} /></main></>
}

const getRoot = () => {
    const element = document.getElementById('root')
    if (!element) throw new Error('A página precisa de um elemento root.')
    return createRoot(element)
}

export const mountPublic = (Page: ComponentType) => getRoot().render(<Page />)
export const mountProtected = (Page: ComponentType<ProtectedProps>) => getRoot().render(<ProtectedRoot Page={Page} />)
