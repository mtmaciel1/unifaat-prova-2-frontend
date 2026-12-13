import { useEffect, useState } from 'react'

export const useObjectUrl = (blob: Blob | null) => {
    const [url, setUrl] = useState<string | null>(null)
    useEffect(() => {
        const objectUrl = blob ? URL.createObjectURL(blob) : null
        setUrl(objectUrl)
        return () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl)
        }
    }, [blob])
    return url
}
