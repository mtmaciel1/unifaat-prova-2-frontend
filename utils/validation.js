import HttpError from './HttpError.js'

export const text = (value, field, maxLength = 120) => {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
        throw new HttpError(400, `Informe ${field} com até ${maxLength} caracteres.`)
    }
    return value.trim()
}

export const email = (value) => {
    const normalized = text(value, 'um e-mail válido', 254).toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new HttpError(400, 'Informe um e-mail válido.')
    return normalized
}

export const password = (value) => {
    if (typeof value !== 'string' || value.length < 6 || Buffer.byteLength(value) > 72) {
        throw new HttpError(400, 'Use uma senha com pelo menos 6 caracteres e até 72 bytes.')
    }
    return value
}

export const positiveInteger = (value, message = 'Identificador inválido.') => {
    const number = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value
    if (!Number.isInteger(number) || number < 1 || number > 2_147_483_647) throw new HttpError(400, message)
    return number
}

export const pagination = ({ page: rawPage, limit: rawLimit } = {}) => {
    const page = positiveInteger(rawPage ?? 1, 'Página inválida.')
    const limit = positiveInteger(rawLimit ?? 10, 'Limite inválido.')
    if (limit > 100) throw new HttpError(400, 'O limite máximo é 100.')
    return { page, limit, offset: (page - 1) * limit }
}

export const patchFields = (body, validators) => {
    const entries = Object.entries(validators).filter(([field]) => Object.hasOwn(body ?? {}, field))
    if (!entries.length) throw new HttpError(400, 'Informe ao menos um campo editável.')
    return Object.fromEntries(entries.map(([field, validate]) => [field, validate(body[field])]))
}
