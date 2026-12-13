import { useCallback, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { getMyPhoto, uploadMyPhoto } from '../api/profile'
import { Feedback } from '../components/Feedback'
import { mountProtected } from '../components/mount'
import { PageHeading } from '../components/PageHeading'
import { useAction } from '../hooks/useAction'
import { useAxios } from '../hooks/useAxios'
import { useObjectUrl } from '../hooks/useObjectUrl'
import type { User } from '../types/User'

type PhotoProps = { user: User }

const PhotoPage = ({ user }: PhotoProps) => {
    const [file, setFile] = useState<File | null>(null)
    const [isPhotoAvailable, setIsPhotoAvailable] = useState<boolean>(Boolean(user.photo))
    const fileInput = useRef<HTMLInputElement>(null)
    const action = useAction()
    const load = useCallback((signal: AbortSignal) => isPhotoAvailable ? getMyPhoto(signal) : Promise.resolve(null), [isPhotoAvailable])
    const photo = useAxios(load)
    const preview = useObjectUrl(file)
    const currentPhoto = useObjectUrl(photo.data)

    const handleFileChange = ({ currentTarget }: ChangeEvent<HTMLInputElement>) => {
        action.clear()
        const nextFile = currentTarget.files?.[0] ?? null
        if (nextFile && (!/\.(jpe?g|png|gif|webp)$/i.test(nextFile.name) || nextFile.size > 5 * 1024 * 1024)) {
            action.setError('Escolha um arquivo JPG, PNG, GIF ou WebP de até 5 MB.')
            currentTarget.value = ''
            setFile(null)
            return
        }
        setFile(nextFile)
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!file) {
            action.setError('Selecione uma foto.')
            return
        }
        void action.run((signal) => uploadMyPhoto(file, signal), 'Foto atualizada.', () => {
            setIsPhotoAvailable(true)
            setFile(null)
            if (fileInput.current) fileInput.current.value = ''
            photo.reload()
        })
    }

    return (
        <>
            <PageHeading title="Minha foto" description="JPG, JPEG, PNG, GIF ou WebP, até 5 MB." />
            <div className="split-layout">
                <section className="card">
                    <h2>Enviar foto</h2>
                    <form className="form-stack" onSubmit={handleSubmit}>
                        <label className="field">
                            <span>Arquivo de imagem</span>
                            <input type="file" name="photo" accept=".jpg,.jpeg,.png,.gif,.webp" ref={fileInput} onChange={handleFileChange} disabled={action.isBusy} />
                        </label>
                        {preview && <img className="photo-preview" src={preview} alt="Prévia da foto selecionada" />}
                        <button className="button" disabled={action.isBusy || !file}>Enviar foto</button>
                    </form>
                    <Feedback isLoading={action.isBusy} error={action.error} notice={action.notice} />
                </section>
                <section className="card">
                    <h2>Foto atual</h2>
                    <Feedback isLoading={photo.isLoading} error={photo.error} />
                    {currentPhoto && <img className="photo-preview" src={currentPhoto} alt="Minha foto de perfil" />}
                    {!currentPhoto && !photo.isLoading && !photo.error && <p className="empty">Você ainda não tem uma foto cadastrada.</p>}
                </section>
            </div>
        </>
    )
}

mountProtected(PhotoPage)
