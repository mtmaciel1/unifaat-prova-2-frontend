import MigrationService from '../Services/MigrationService.js'

export default {
    name: 'migrate',
    handle: async () => {
        const files = await MigrationService.migrate()
        console.log(files.length ? `Migrations aplicadas: ${files.join(', ')}.` : 'O banco já está atualizado.')
    },
}
