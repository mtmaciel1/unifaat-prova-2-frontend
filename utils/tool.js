import { executionUnit } from './executionUnit.js'

const snakeCase = /^[a-z][a-z0-9_]*$/

export const createTool = ({ description, input = {}, ...definition }) => {
    const { name, handle } = executionUnit('Tool', definition)
    if (!snakeCase.test(name)) throw new TypeError(`Tool ${name} precisa ter o nome em snake_case.`)
    if (typeof description !== 'string' || !description.trim()) throw new TypeError(`Tool ${name} precisa de uma description.`)
    return { name, description, input, handle }
}
