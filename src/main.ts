import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router/index'
import { setupRouterGuards } from './router/guards'
import App from './App.vue'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

setupRouterGuards(router)

app.mount('#app')
