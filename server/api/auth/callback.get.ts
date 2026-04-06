import crypto from "crypto"
import { OAuthProvider } from "@/generated/prisma/enums"
import { codeToToken, normalizeOAuthProvider } from "../../utils/auth"
import { prisma } from "../../utils/prisma"

type GoogleUserInfo = {
  sub: string
  email: string
  name?: string
  picture?: string
}

const hashToken = (token: string): string => crypto.createHash("sha256").update(token).digest("hex")

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const provider = normalizeOAuthProvider(query.provider)
  const baseUrl = getRequestURL(event).origin
  const code = typeof query.code === "string" ? query.code : ""
  const state = typeof query.state === "string" ? query.state : ""
  const cookieState = getCookie(event, "oauth_state") || ""

  if (!code) {
    throw createError({ statusCode: 400, statusMessage: "Missing OAuth code" })
  }
  if (!state || !cookieState || state !== cookieState) {
    throw createError({ statusCode: 400, statusMessage: "Invalid OAuth state" })
  }
  deleteCookie(event, "oauth_state", { path: "/" })

  const token = await codeToToken(code, provider, baseUrl)
  const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  })
  const userInfo = (await userRes.json()) as GoogleUserInfo

  if (!userRes.ok || !userInfo.email || !userInfo.sub) {
    throw createError({ statusCode: 401, statusMessage: "Failed to fetch Google user profile" })
  }

  const user = await prisma.user.upsert({
    where: { email: userInfo.email },
    update: {
      name: userInfo.name || undefined,
      image: userInfo.picture || undefined,
      emailVerified: new Date(),
    },
    create: {
      email: userInfo.email,
      name: userInfo.name || null,
      image: userInfo.picture || null,
      emailVerified: new Date(),
    },
  })

  await prisma.account.upsert({
    where: {
      provider_providerAccountId: {
        provider: OAuthProvider.GOOGLE,
        providerAccountId: userInfo.sub,
      },
    },
    update: {
      userId: user.id,
      accessToken: token.access_token,
      refreshToken: token.refresh_token || null,
      scope: token.scope || null,
      tokenType: token.token_type || null,
      expiresAt: token.expires_in ? new Date(Date.now() + token.expires_in * 1000) : null,
    },
    create: {
      userId: user.id,
      provider: OAuthProvider.GOOGLE,
      providerAccountId: userInfo.sub,
      accessToken: token.access_token,
      refreshToken: token.refresh_token || null,
      scope: token.scope || null,
      tokenType: token.token_type || null,
      expiresAt: token.expires_in ? new Date(Date.now() + token.expires_in * 1000) : null,
    },
  })

  const sessionToken = crypto.randomBytes(32).toString("hex")
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)

  await prisma.session.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(sessionToken),
      expiresAt,
      ipAddress: getRequestIP(event) || null,
      userAgent: getHeader(event, "user-agent") || null,
    },
  })

  setCookie(event, "session_token", sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  })

  return sendRedirect(event, "/dashboard")
})
