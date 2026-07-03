import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import { vRipple } from './directives/ripple'
import './styles/variables.css'

const app = createApp(App)
app.use(ElementPlus)
app.use(router)
app.directive('ripple', vRipple)
app.mount('#app')
