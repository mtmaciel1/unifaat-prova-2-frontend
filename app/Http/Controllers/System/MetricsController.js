import { registry } from '../../../../utils/metrics.js'

export default {
    method: 'get', path: '/metrics', isInternal: true,
    handle: async (_request, response) => response.type(registry.contentType).send(await registry.metrics()),
}
