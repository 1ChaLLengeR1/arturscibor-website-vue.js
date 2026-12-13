import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import store from "./storage";
import { i18n } from "./utils/i18n";
import { initTheme } from "./utils/theme";
// Roboto z paczki (hostowany lokalnie) — font designu.
import "roboto-fontface/css/roboto/roboto-fontface.css";
import "./styles/tokens.scss";
import "./styles/base.scss";

const app = createApp(App);

app.use(router);
app.use(store);
app.use(i18n);

initTheme();

app.mount("#app");
