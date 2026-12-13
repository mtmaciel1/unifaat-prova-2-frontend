export const executionUnit = (kind, definition) => {
    const { name, handle } = definition ?? {}
    if (typeof name !== 'string' || !name.trim()) throw new TypeError(`${kind} precisa de um nome.`)
    if (typeof handle !== 'function') throw new TypeError(`${kind} precisa de um handle.`)
    return { name, handle }
}
