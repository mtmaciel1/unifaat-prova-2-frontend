import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { login } from '../api/auth'
import { createUser } from '../api/users'
import { Feedback } from '../components/Feedback'
import { FormField } from '../components/FormField'
import { Brand } from '../components/Header'
import { mountPublic } from '../components/mount'
import { useAction } from '../hooks/useAction'
import type { UserCreate } from '../types/User'

const params = new URLSearchParams(location.search)
const isRegistration = params.get('mode') === 'register'
const session = params.get('session')

const LoginPage = () => {
    const [form, setForm] = useState<UserCreate>({ name: '', email: '', password: '' })
    const { run, error, setError, isBusy, clear, notice } = useAction()
    const title = isRegistration ? 'Criar conta' : 'Entrar'

    const handleFieldChange = ({ currentTarget: { name, value } }: ChangeEvent<HTMLInputElement>) => {
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        clear()
        const { name: rawName, email: rawEmail, password } = form
        const name = rawName.trim()
        const email = rawEmail.trim()
        if (!email || password.length < 6 || new TextEncoder().encode(password).length > 72 || (isRegistration && !name)) {
            setError('Confira os dados. A senha deve ter pelo menos 6 caracteres e até 72 bytes.')
            return
        }
        const submit = async (signal: AbortSignal) => {
            if (isRegistration) await createUser({ name, email, password }, signal)
            await login({ email, password }, signal)
        }
        void run(submit, 'Acesso autorizado.', () => location.replace('/users.html'))
    }

    return (
        <main className="login-layout">
            <div className="login-brand"><Brand /></div>
            <section className="card login-card" aria-labelledby="login-title">
                <h1 id="login-title">{title}</h1>
                {session === 'expired' && !error && <p className="message pending">Entre para acessar sua conta.</p>}
                {session === 'closed' && !error && <p className="message success">Sessão encerrada.</p>}
                <form className="form-stack" onSubmit={handleSubmit}>
                    {isRegistration && <FormField name="name" label="Nome completo" value={form.name} onChange={handleFieldChange} autoComplete="name" />}
                    <FormField name="email" label="E-mail" value={form.email} onChange={handleFieldChange} type="email" maxLength={254} autoComplete="email" />
                    <FormField name="password" label="Senha" value={form.password} onChange={handleFieldChange} type="password" minLength={6} maxLength={72} autoComplete={isRegistration ? 'new-password' : 'current-password'} />
                    <button className="button" disabled={isBusy}>{title}</button>
                </form>
                <Feedback isLoading={isBusy} error={error} notice={notice} />
                <p className="login-switch">{isRegistration ? <a href="/login.html">Voltar para entrar</a> : <a href="/login.html?mode=register">Criar conta</a>}</p>
            </section>
        </main>
    )
}

mountPublic(LoginPage)
