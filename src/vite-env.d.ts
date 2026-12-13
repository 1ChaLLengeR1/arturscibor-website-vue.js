/// <reference types="vite/client" />

// Pliki `.vue` importowane z `.ts` (router, main) — `tsc` nie czyta ich bez tej deklaracji.
declare module "*.vue" {
  import type { DefineComponent } from "vue";

  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}
