import Vue from "vue";
import App from "./App.vue";
import router from "./router";
import store from "./store";
import { createPinia, PiniaVuePlugin } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import { syncFromIndexedDB } from "@/utils/storage";
import "@/utils/vant-ui.js";
import "@/styles/tailwind.css";

Vue.config.productionTip = false;

// 注册 Pinia
Vue.use(PiniaVuePlugin);
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

// 后台同步 IndexedDB 数据到 localStorage
syncFromIndexedDB();

new Vue({
  router,
  store,
  pinia,
  render: (h) => h(App),
}).$mount("#app");
