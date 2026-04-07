<script setup lang="ts">
import { useAuth } from '@/composables/useAuth';
const { user, loggedIn, fetchUser, logout } = useAuth();

onMounted(async () => {
    await fetchUser();
});
</script>

<template>
    <div>
        <h1>Hello World</h1>
        <h2>Auth Status: {{ loggedIn ? 'Logged In' : 'Logged Out' }}</h2>
        <div v-if="loggedIn">
            <p>Welcome, {{ user.name }}</p>
            <button @click="logout">Logout</button>
            <NuxtLink to="/dashboard">Dashboard</NuxtLink>
        </div>
        <div v-else>
            <p>Please login to continue</p>
            <a href="/api/auth/google">Login with Google</a>
        </div>
    </div>
</template>