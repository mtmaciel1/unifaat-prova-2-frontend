import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

export const loadUnits = async (directory, suffix) => {
    const entries = await readdir(directory, { recursive: true, withFileTypes: true })
    const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith(`${suffix}.js`))
    return Promise.all(files.map(async ({ name, parentPath }) => {
        const { default: unit } = await import(pathToFileURL(join(parentPath, name)).href)
        if (typeof unit?.handle !== 'function') throw new Error(`Unidade inválida: ${name}.`)
        return unit
    }))
}
