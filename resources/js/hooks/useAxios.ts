import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../api/client'

export const useAxios = <T>(load: (signal: AbortSignal) => Promise<T>) => {
    const [data, setData] = useState<T | null>(null)
    const [error, setError] = useState<string>('')
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [revision, setRevision] = useState<number>(0)
    const reload = useCallback(() => setRevision((current) => current + 1), [])

    useEffect(() => {
        const controller = new AbortController()
        const run = async () => {
            setIsLoading(true)
            setError('')
            try {
                const result = await load(controller.signal)
                if (!controller.signal.aborted) setData(result)
            } catch (failure) {
                if (!controller.signal.aborted) {
                    setData(null)
                    setError(getErrorMessage(failure))
                }
            } finally {
                if (!controller.signal.aborted) setIsLoading(false)
            }
        }
        void run()
        return () => controller.abort()
    }, [load, revision])

    return { data, error, isLoading, reload }
}
