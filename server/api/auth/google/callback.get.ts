import { upsertUserAndCreateSession } from "~~/server/utils/auth";

export default defineEventHandler(async (event) => {
    const { code, state, error } = getQuery(event);

    if (error) {
        throw createError({
            statusCode: 400,
            message: `OAuth error: ${error}`,
        })
    }

    const storedState = getCookie(event, 'oauth_state');
    if (!state || state !== storedState) {
        throw createError({
            statusCode: 400,
            message: 'Invalid state parameter',
        });
    }
    deleteCookie(event, 'oauth_state');

    const tokens = await $fetch<any>(
        'https://oauth2.googleapis.com/token',
        {
            method: 'POST',
            body: {
                code,
                client_id: process.env.GOOGLE_CLIENT_ID!,
                client_secret: process.env.GOOGLE_CLIENT_SECRET!,
                redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
                grant_type: 'authorization_code',
            },
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        }
    );

    const { access_token } = tokens;

    const user = await $fetch<any>(
        'https://www.googleapis.com/oauth2/v2/userinfo',
        {
            headers: {
                Authorization: `Bearer ${access_token}`,
            },
        }
    );

    const rawToken = await upsertUserAndCreateSession({
        googleUser: user,
        tokens,
        meta: {
            ipAddress: getRequestIP(event),
            userAgent: getRequestHeader(event, 'user-agent'),
        }
    });

    setCookie(
        event,
        'session_token',
        rawToken,
        {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 30, // 30 days
            path: '/',
        }
    )
    event.context.user = user;
    const returnTo = getCookie(event, 'oauth_return_to');
    deleteCookie(event, 'oauth_return_to');
    const redirectPath =
        returnTo && returnTo.startsWith('/') ? returnTo : '/';

    return sendRedirect(event, redirectPath);
})