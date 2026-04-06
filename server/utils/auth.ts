import crypto from "crypto"
import { OAuthProvider } from "~/generated/prisma/enums"

type OAuthQueryParams = Record<string, string>;

type ProviderStrategy = {
    authBaseUrl: string;
    tokenUrl: string;
    getRedirectPath: () => string;
    buildQuery: (state: string, baseUrl: string) => OAuthQueryParams;
    buildTokenParams: (code: string, baseUrl: string) => OAuthQueryParams;
};

type OAuthTokenResponse = {
    access_token: string;
    token_type: string;
    expires_in?: number;
    refresh_token?: string;
    scope?: string;
    id_token?: string;
}

export const createOAuthState = (length: number = 32): string => {
    return crypto.randomBytes(length).toString("hex");
}

const PROVIDERS: Partial<Record<OAuthProvider, ProviderStrategy>> = {
    [OAuthProvider.GOOGLE]: {
        authBaseUrl: "https://accounts.google.com/o/oauth2/v2/auth",
        tokenUrl: "https://oauth2.googleapis.com/token",
        getRedirectPath: () => process.env.GOOGLE_REDIRECT_URI || "",
        buildQuery: (state: string, baseUrl: string) => {
            return {
                client_id: process.env.GOOGLE_CLIENT_ID || "",
                redirect_uri: `${baseUrl}${process.env.GOOGLE_REDIRECT_URI || ""}`,
                response_type: "code",
                scope: "openid email profile",
                state: state
            }
        }
        ,
        buildTokenParams: (code: string, baseUrl: string) => {
            return {
                grant_type: "authorization_code",
                code,
                client_id: process.env.GOOGLE_CLIENT_ID || "",
                client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
                redirect_uri: `${baseUrl}${process.env.GOOGLE_REDIRECT_URI || ""}`
            }
        }
    }
}

function resolveBaseUrl(baseUrl?: string): string {
    const envBase = process.env.BASE_URL
    if (envBase && envBase.length > 0) {
        return envBase
    }
    if (baseUrl && baseUrl.length > 0) {
        return baseUrl
    }
    throw createError({ statusCode: 500, statusMessage: "BASE_URL is missing" })
}

export function getOAuthRedirectUrl(provider: OAuthProvider, state: string = createOAuthState(), baseUrl?: string) {
    const strategy = PROVIDERS[provider]
    if (!strategy) {
        throw createError({ statusCode: 400, statusMessage: "Unsupported provider" })
    }
    const params = strategy.buildQuery(state, resolveBaseUrl(baseUrl))
    return `${strategy.authBaseUrl}?${new URLSearchParams(params).toString()}`
}

export async function codeToToken(code: string, provider: OAuthProvider, baseUrl?: string): Promise<OAuthTokenResponse> {
    const strategy = PROVIDERS[provider]
    if (!strategy) {
        throw createError({ statusCode: 400, statusMessage: "Unsupported provider" })
    }

    const res = await fetch(strategy.tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(strategy.buildTokenParams(code, resolveBaseUrl(baseUrl))).toString()
    })
    const json = await res.json()
    if (!res.ok) {
        throw createError({
            statusCode: 401,
            statusMessage: json?.error_description || json?.error || "Token exchange failed"
        })
    }
    return json as OAuthTokenResponse
}

export function getOAuthCallbackUrl(provider: OAuthProvider, baseUrl?: string): string {
    const strategy = PROVIDERS[provider]
    if (!strategy) {
        throw createError({ statusCode: 400, statusMessage: "Unsupported provider" })
    }
    return `${resolveBaseUrl(baseUrl)}${strategy.getRedirectPath()}`
}

export function normalizeOAuthProvider(rawProvider: unknown): OAuthProvider {
    if (typeof rawProvider !== "string") {
        throw createError({ statusCode: 400, statusMessage: "Provider is required" })
    }
    const normalized = rawProvider.toUpperCase()
    if (normalized !== OAuthProvider.GOOGLE) {
        throw createError({ statusCode: 400, statusMessage: "Only GOOGLE is supported right now" })
    }
    return OAuthProvider.GOOGLE
}