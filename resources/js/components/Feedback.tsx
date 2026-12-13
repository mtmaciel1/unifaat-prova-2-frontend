type FeedbackProps = { isLoading?: boolean; error?: string; notice?: string }

export const Feedback = ({ isLoading = false, error, notice }: FeedbackProps) => (
    <div className="feedback">
        {isLoading && <p className="message pending" role="status">Carregando…</p>}
        {error && <p className="message error" role="alert">{error}</p>}
        {notice && <p className="message success" role="status">{notice}</p>}
    </div>
)
