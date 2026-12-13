import type { ReactNode } from 'react'

export type Column<T> = { label: string; render: (row: T) => ReactNode }

type TableProps<T extends { id: number }> = {
    rows: T[]
    columns: Column<T>[]
    empty: string
    onEdit?: (row: T) => void
    onDelete?: (row: T) => void
    isBusy?: boolean
}

export const Table = <T extends { id: number }>({ rows, columns, empty, onEdit, onDelete, isBusy }: TableProps<T>) => {
    if (!rows.length) return <p className="empty">{empty}</p>
    const isActionColumnVisible = Boolean(onEdit || onDelete)
    return (
        <div className="table-scroll">
            <table>
                <thead><tr>
                    {columns.map(({ label }) => <th key={label} scope="col">{label}</th>)}
                    {isActionColumnVisible && <th scope="col">Ações</th>}
                </tr></thead>
                <tbody>
                    {rows.map((row) => {
                        const handleEditClick = () => onEdit?.(row)
                        const handleDeleteClick = () => onDelete?.(row)
                        return (
                            <tr key={row.id}>
                                {columns.map(({ label, render }) => <td key={label}>{render(row)}</td>)}
                                {isActionColumnVisible && <td className="row-actions">
                                    {onEdit && <button type="button" className="button secondary small" onClick={handleEditClick} disabled={isBusy}>Editar</button>}
                                    {onDelete && <button type="button" className="button danger small" onClick={handleDeleteClick} disabled={isBusy}>Excluir</button>}
                                </td>}
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
