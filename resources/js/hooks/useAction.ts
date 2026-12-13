import { useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '../api/client'

export const useAction = () => {
    const request = useRef<AbortController | null>(null)
    const [isBusy, setIsBusy] = useState<boolean>(false)
    const [error, setError] = useState<string>('')
    const [notice, setNotice] = useState<string>('')

    useEffect(() => () => request.current?.abort(), [])

    const run = async <T,>(action: (signal: AbortSignal) => Promise<T>, message: string, onSuccess?: (result: T) => void) => {
        request.current?.abort()
        const controller = new AbortController()
        request.current = controller
        setIsBusy(true)
        setError('')
        setNotice('')
        try {
            const result = await action(controller.signal)
            if (controller.signal.aborted) return
            setNotice(message)
            onSuccess?.(result)
        } catch (failure) {
            if (!controller.signal.aborted) setError(getErrorMessage(failure))
        } finally {
            if (!controller.signal.aborted) setIsBusy(false)
        }
    }

    const clear = () => {
        setError('')
        setNotice('')
    }

    return { isBusy, error, notice, setError, clear, run }
}
