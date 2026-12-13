type PageHeadingProps = { title: string; description: string }

export const PageHeading = ({ title, description }: PageHeadingProps) => (
    <div className="page-heading">
        <h1>{title}</h1>
        <p>{description}</p>
    </div>
)
