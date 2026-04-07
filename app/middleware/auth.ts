import { useAuth } from "@/composables/useAuth";

export default defineNuxtRouteMiddleware(async () => {
    const { loggedIn, fetchUser } = useAuth();

    await fetchUser();

    if (!loggedIn.value) {
        return navigateTo('/login');
    }
})