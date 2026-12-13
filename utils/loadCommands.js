import { loadUnits } from './loadUnits.js'

export const loadCommands = async () => {
    const commands = await loadUnits(new URL('../app/Commands/', import.meta.url), 'Command')
    const byName = new Map(commands.map(({ name, handle }) => [name, handle]))
    if (byName.has(undefined) || byName.size !== commands.length) throw new Error('Commands sem nome ou duplicados.')
    return byName
}
