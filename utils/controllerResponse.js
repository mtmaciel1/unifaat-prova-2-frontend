export const json = (handle, status = 200) => async (request, response) => {
    const data = await handle(request)
    return response.status(status).json(data)
}

export const noContent = (handle) => async (request, response) => {
    await handle(request)
    return response.status(204).end()
}
