import { OAuthProvider } from "@/generated/prisma/enums"
import { createOAuthState, getOAuthRedirectUrl, normalizeOAuthProvider } from "../utils/auth"

export default defineEventHandler(async (event) => {
    const provider = normalizeOAuthProvider(getQuery(event).provider)
    const state = createOAuthState()
    const baseUrl = getRequestURL(event).origin
    setCookie(event, "oauth_state", state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 10
    })

    const redirectUrl = getOAuthRedirectUrl(provider as OAuthProvider, state, baseUrl)
    return sendRedirect(event, redirectUrl)
})