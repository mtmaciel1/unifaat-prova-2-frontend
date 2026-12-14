import { loadUnits } from './loadUnits.js'

export const loadEvents = async () => {
    const events = await loadUnits(new URL('../app/Events/', import.meta.url), 'Event')
    const names = new Set(events.map(({ name }) => name))
    if (names.size !== events.length) throw new Error('Events sem nome ou duplicados.')
    return events
}
