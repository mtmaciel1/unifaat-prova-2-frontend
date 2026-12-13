export const parseCookies = (header = '') => {
    const pairs = header.split(';').flatMap((item) => {
        const separator = item.indexOf('=')
        if (separator < 1) return []
        const name = item.slice(0, separator).trim()
        const value = item.slice(separator + 1).trim()
        try {
            return [[name, decodeURIComponent(value)]]
        } catch {
            return [[name, value]]
        }
    })
    return Object.fromEntries(pairs)
}
