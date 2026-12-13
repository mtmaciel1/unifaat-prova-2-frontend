import type { ChangeEventHandler, Ref } from 'react'

type FormFieldProps = {
    name: string
    label: string
    value: string
    onChange: ChangeEventHandler<HTMLInputElement>
    type?: 'text' | 'email' | 'password'
    autoComplete?: string
    inputRef?: Ref<HTMLInputElement>
    maxLength?: number
    minLength?: number
}

export const FormField = ({ name, label, value, onChange, type = 'text', autoComplete, inputRef, maxLength = 120, minLength }: FormFieldProps) => (
    <label className="field">
        <span>{label}</span>
        <input
            name={name}
            type={type}
            value={value}
            autoComplete={autoComplete}
            onChange={onChange}
            ref={inputRef}
            maxLength={maxLength}
            minLength={minLength}
            required
        />
    </label>
)
