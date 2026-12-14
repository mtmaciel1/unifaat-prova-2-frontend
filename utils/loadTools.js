import { loadUnits } from './loadUnits.js'

export const loadTools = async () => {
    const tools = await loadUnits(new URL('../app/Tools/', import.meta.url), 'Tool')
    const names = new Set(tools.map(({ name }) => name))
    if (names.size !== tools.length) throw new Error('Tools sem nome ou duplicadas.')
    return tools
}
