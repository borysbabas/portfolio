import { initBotId } from "botid/client/core";

// Vercel BotID: an invisible check that the contact form is sent from a real browser.
// It tags requests to the paths below; server/api/contact.post.ts reads the verdict.
export default defineNuxtPlugin({
    enforce: "pre",
    setup() {
        initBotId({ protect: [{ path: "/api/contact", method: "POST" }] });
    },
});
