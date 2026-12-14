import MessageService from '../Services/MessageService.js'
import { createJob } from '../../utils/job.js'

export default createJob({
    name: 'SaveMessageJob',
    handle: (payload) => MessageService.save(payload),
})