import HttpError from './HttpError.js'

export const one = (message) => ({ rows: [row] }) => {
    if (!row) throw new HttpError(404, message)
    return row
}

export const all = ({ rows }) => rows

export const translateError = (code, status, message) => (error) => {
    if (error.code === code) throw new HttpError(status, message)
    throw error
}
