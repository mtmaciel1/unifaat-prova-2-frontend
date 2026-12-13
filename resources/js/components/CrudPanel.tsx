import { useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { useAction } from '../hooks/useAction'
import { Feedback } from './Feedback'
import { FormField } from './FormField'
import { Table } from './Table'
import type { Column } from './Table'

type Field<Draft> = { key: keyof Draft & string; label: string }
type Entity = { id: number; name: string }

type CrudPanelProps<Row extends Entity, Draft extends object> = {
    label: string
    listTitle: string
    fields: Field<Draft>[]
    initialDraft: Draft
    toDraft: (row: Row) => Draft
    columns: Column<Row>[]
    rows: Row[] | null
    isLoading: boolean
    error: string
    api: {
        create: (draft: Draft, signal?: AbortSignal) => Promise<Row>
        update: (id: number, draft: Draft, signal?: AbortSignal) => Promise<Row>
        remove: (id: number, signal?: AbortSignal) => Promise<void>
    }
    onChange: () => void
    onRemove: () => void
    footer?: ReactNode
}

export const CrudPanel = <Row extends Entity, Draft extends object>({
    label, listTitle, fields, initialDraft, toDraft, columns, rows, isLoading, error, api, onChange, onRemove, footer,
}: CrudPanelProps<Row, Draft>) => {
    const [draft, setDraft] = useState<Draft>(initialDraft)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [pendingDelete, setPendingDelete] = useState<Row | null>(null)
    const { run, clear, setError, isBusy, notice, error: actionError } = useAction()

    const resetForm = () => {
        setEditingId(null)
        setDraft(initialDraft)
    }

    const handleFieldChange = ({ currentTarget }: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = currentTarget
        setDraft((current) => ({ ...current, [name]: value }))
    }

    const handleEdit = (row: Row) => {
        clear()
        setPendingDelete(null)
        setDraft(toDraft(row))
        setEditingId(row.id)
    }

    const handleDelete = (row: Row) => {
        clear()
        setPendingDelete(row)
    }

    const handleCancelClick = () => {
        clear()
        resetForm()
    }

    const handleKeepClick = () => setPendingDelete(null)

    const handleConfirmDeleteClick = () => {
        if (!pendingDelete) return
        void run((signal) => api.remove(pendingDelete.id, signal), 'Registro excluído.', () => {
            if (pendingDelete.id === editingId) resetForm()
            setPendingDelete(null)
            onRemove()
        })
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        clear()
        if (fields.some(({ key }) => !String(draft[key] ?? '').trim())) {
            setError('Preencha todos os campos.')
            return
        }
        const save = (signal: AbortSignal) => editingId === null
            ? api.create(draft, signal)
            : api.update(editingId, draft, signal)
        void run(save, 'Registro salvo.', () => {
            resetForm()
            onChange()
        })
    }

    return (
        <div className="split-layout">
            <section className="card">
                <h2>{editingId === null ? `Novo ${label}` : `Editar ${label}`}</h2>
                <form className="form-stack" onSubmit={handleSubmit}>
                    {fields.map(({ key, label: fieldLabel }) => <FormField key={key} name={key} label={fieldLabel} value={String(draft[key] ?? '')} onChange={handleFieldChange} />)}
                    <div className="form-actions">
                        <button className="button" disabled={isBusy}>Salvar</button>
                        {editingId !== null && <button className="button secondary" type="button" onClick={handleCancelClick} disabled={isBusy}>Cancelar</button>}
                    </div>
                </form>
                <Feedback isLoading={isBusy} error={actionError} notice={notice} />
            </section>
            <section className="card">
                <h2>{listTitle}</h2>
                <Feedback error={error} isLoading={isLoading} />
                {pendingDelete && <div className="confirm-box" role="group" aria-label="Confirmar exclusão">
                    <p>Excluir <strong>{pendingDelete.name}</strong>?</p>
                    <button type="button" className="button danger small" onClick={handleConfirmDeleteClick} disabled={isBusy}>Confirmar exclusão</button>
                    <button type="button" className="button secondary small" onClick={handleKeepClick} disabled={isBusy}>Manter registro</button>
                </div>}
                {rows && <Table rows={rows} columns={columns} empty="Nenhum registro cadastrado." onEdit={handleEdit} onDelete={handleDelete} isBusy={isBusy || isLoading} />}
                {footer}
            </section>
        </div>
    )
}
