const TO = "info@borysbabas.dev";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const field = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/**
 * The contact form on the home page. The message goes to my inbox as plain text, with the sender's
 * address as Reply-To, so answering it is just pressing reply.
 * shortcut: the honeypot is the only spam check; add a Vercel Firewall rate limit on this path if spam gets through.
 */
export default defineEventHandler(async (event) => {
    const body = await readBody<{ name?: unknown; email?: unknown; message?: unknown; website?: unknown }>(event);
    // A field people never see: a bot that fills in everything gets a success and sends nothing
    if (field(body.website)) return { sent: true };

    const name = field(body.name).replace(/\s+/g, " ");
    const email = field(body.email);
    const message = field(body.message);
    if (!name || name.length > 200 || !EMAIL.test(email) || email.length > 320 || !message || message.length > 5000) {
        throw createError({ statusCode: 400, statusMessage: "Fill in a name, a valid email address and a message" });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw createError({ statusCode: 503, statusMessage: "Email isn't configured" });

    await $fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: {
            from: "borysbabas.dev <contact@borysbabas.dev>",
            to: [TO],
            reply_to: email,
            subject: `Message from ${name}`,
            text: `${message}\n\n${name} <${email}>`,
        },
    }).catch(() => {
        throw createError({ statusCode: 502, statusMessage: "The message couldn't be sent" });
    });
    return { sent: true };
});
