import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.belocal.app",
  appName: "Be Local",
  webDir: "dist",
  server: {
    url: "https://barrio-sense-app.lovable.app/",
    cleartext: false,
    androidScheme: "https",
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
