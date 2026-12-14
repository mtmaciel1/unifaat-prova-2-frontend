import { Client } from '@elastic/elasticsearch'

const state = { client: null }

export const getElastic = () => {
    state.client ??= new Client({ node: process.env.ELASTIC_URL })
    return state.client
}

export const usersIndex = () => process.env.ELASTIC_INDEX ?? 'users'