import { hashToken } from "~~/server/utils/auth";
import prisma from "~~/server/utils/db";

export default defineEventHandler(async (event) => {
    const sessionToken = getCookie(event, 'session_token');
    if (!sessionToken) return;
    
    const tokenHash = await hashToken(sessionToken);
    const session = await prisma.session.findUnique({
        where: {
            tokenHash,
        },
        include: {
            user: true,
        },
    });
    
    if (!session || session.expiresAt < new Date()) {
        deleteCookie(event, 'session_token');
        return
        // throw createError({
        //     statusCode: 401,
        //     message: 'Unauthorized',
        // });
    }

    event.context.user = session.user;
});