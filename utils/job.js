import { executionUnit } from './executionUnit.js'

export const createJob = (definition) => executionUnit('Job', definition)
