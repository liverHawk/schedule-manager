import { createHash, randomBytes } from 'crypto';
import { OAuthProvider } from '@/generated/prisma/enums';
import prisma from './db';

interface UpsertUserAndCreateSessionParams {
    googleUser: {
        id: string;
        email: string;
        name?: string;
        picture?: string;
    },
    tokens: {
        access_token: string;
        refresh_token: string;
        expires_in?: number;
        scope?: string;
        token_type?: string;
    },
    meta: {
        ipAddress?: string;
        userAgent?: string;
    }
}

export async function hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
}

export async function generateSessionToken() {
    return randomBytes(32).toString('hex');
}

export async function upsertUserAndCreateSession(
    params: UpsertUserAndCreateSessionParams
): Promise<string> {
    const user = await prisma.user.upsert({
        where: { email: params.googleUser.email },
        update: {
            name: params.googleUser.name,
            image: params.googleUser.picture,
        },
        create: {
            email: params.googleUser.email,
            name: params.googleUser.name,
            image: params.googleUser.picture,
        }
    });

    await prisma.account.upsert({
        where: {
            provider_providerAccountId: {
                provider: OAuthProvider.GOOGLE,
                providerAccountId: params.googleUser.id,
            }
        },
        update: {
            accessToken: params.tokens.access_token,
            refreshToken: params.tokens.refresh_token,
            expiresAt: params.tokens.expires_in ? new Date(Date.now() + params.tokens.expires_in * 1000) : null,
            scope: params.tokens.scope,
            tokenType: params.tokens.token_type,
        },
        create: {
            userId: user.id,
            provider: OAuthProvider.GOOGLE,
            providerAccountId: params.googleUser.id,
            accessToken: params.tokens.access_token,
            refreshToken: params.tokens.refresh_token,
            expiresAt: params.tokens.expires_in ? new Date(Date.now() + params.tokens.expires_in * 1000) : null,
            scope: params.tokens.scope,
            tokenType: params.tokens.token_type,
        },
    });

    const rawToken = await generateSessionToken();
    await prisma.session.create({
        data: {
            userId: user.id,
            tokenHash: await hashToken(rawToken),
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days
            ipAddress: params.meta.ipAddress,
            userAgent: params.meta.userAgent,
        },
    });
    return rawToken;
}