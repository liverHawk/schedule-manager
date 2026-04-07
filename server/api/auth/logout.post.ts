import { hashToken } from "~~/server/utils/auth";
import prisma from "~~/server/utils/db";

export default defineEventHandler(async (event) => {
    const rawToken = getCookie(event, 'session_token');
    if (rawToken) {
        await prisma.session.deleteMany({
            where: {
                tokenHash: await hashToken(rawToken)
            }
        })
        deleteCookie(event, 'session_token');
    }
    return {
        ok: true,
    }
})