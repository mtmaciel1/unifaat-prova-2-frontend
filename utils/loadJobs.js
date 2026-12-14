import { loadUnits } from './loadUnits.js'

export const loadJobs = async () => {
    const jobs = await loadUnits(new URL('../app/Jobs/', import.meta.url), 'Job')
    const byName = new Map(jobs.map(({ name, handle }) => [name, handle]))
    if (byName.size !== jobs.length) throw new Error('Jobs sem nome ou duplicados.')
    return byName
}