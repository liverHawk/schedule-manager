import { randomUUID } from 'crypto'

export default defineEventHandler(async (event) => {
    const state = randomUUID();
    const { returnTo } = getQuery(event);
    const safeReturnTo =
        typeof returnTo === 'string' && returnTo.startsWith('/') ? returnTo : null;

    setCookie(event, 'oauth_state', state, {
        httpOnly: true,
        maxAge: 60 * 10, // 10 minutes
        path: '/',
    })
    if (safeReturnTo) {
        setCookie(event, 'oauth_return_to', safeReturnTo, {
            httpOnly: true,
            maxAge: 60 * 10, // 10 minutes
            path: '/',
        });
    }

    const params = new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
        response_type: 'code',
        scope: 'email profile openid',
        state,
    })

    return sendRedirect(
        event,
        `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    )
})