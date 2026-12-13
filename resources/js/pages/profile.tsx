import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { updateMe } from '../api/profile'
import { Feedback } from '../components/Feedback'
import { FormField } from '../components/FormField'
import { mountProtected } from '../components/mount'
import { PageHeading } from '../components/PageHeading'
import { useAction } from '../hooks/useAction'
import type { User } from '../types/User'

type ProfileProps = { user: User }
type ProfileFields = Pick<User, 'name' | 'email'>

const ProfilePage = ({ user }: ProfileProps) => {
    const [form, setForm] = useState<ProfileFields>({ name: user.name, email: user.email })
    const nameInput = useRef<HTMLInputElement>(null)
    const { run, isBusy, error, setError, notice } = useAction()

    useEffect(() => nameInput.current?.focus(), [])

    const handleFieldChange = ({ currentTarget: { name, value } }: ChangeEvent<HTMLInputElement>) => {
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const name = form.name.trim()
        const email = form.email.trim()
        if (!name || !email) {
            setError('Informe o nome e o e-mail.')
            return
        }
        void run((signal) => updateMe({ name, email }, signal), 'Perfil atualizado.', ({ name, email }) => setForm({ name, email }))
    }

    return (
        <>
            <PageHeading title="Meu perfil" description="Atualize o nome e o e-mail da sua conta." />
            <section className="card form-card" aria-label="Dados do meu perfil">
                <form className="form-stack" onSubmit={handleSubmit}>
                    <FormField name="name" label="Nome completo" value={form.name} onChange={handleFieldChange} autoComplete="name" inputRef={nameInput} />
                    <FormField name="email" label="E-mail" value={form.email} onChange={handleFieldChange} type="email" autoComplete="email" maxLength={254} />
                    <button className="button" disabled={isBusy}>Salvar alterações</button>
                </form>
                <Feedback isLoading={isBusy} error={error} notice={notice} />
            </section>
        </>
    )
}

mountProtected(ProfilePage)
