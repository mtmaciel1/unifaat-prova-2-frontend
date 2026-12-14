import SearchService from '../Services/SearchService.js'
import { createJob } from '../../utils/job.js'

export default createJob({
    name: 'SyncElasticJob',
    handle: ({ userId }) => SearchService.syncUser(userId),
})