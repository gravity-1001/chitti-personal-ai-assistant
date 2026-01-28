import type { ClawdbotPluginApi } from "clawdbot/plugin-sdk";
import { emptyPluginConfigSchema } from "clawdbot/plugin-sdk";
import { gmailPlugin } from "./src/channel.js";
import { setGmailRuntime } from "./src/runtime.js";

const plugin = {
  id: "gmail",
  name: "Gmail",
  description: "Gmail channel plugin via gog CLI",
  configSchema: emptyPluginConfigSchema(),
  register(api: ClawdbotPluginApi) {
    setGmailRuntime(api.runtime);
    api.registerChannel({ plugin: gmailPlugin });
  },
};

export default plugin;
