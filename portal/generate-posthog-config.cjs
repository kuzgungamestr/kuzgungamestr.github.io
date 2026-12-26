/* Generate the public static deployment artifact; never use a personal API key. */
const fs=require('node:fs'),path=require('node:path');
const token=process.env.POSTHOG_PUBLIC_PROJECT_TOKEN,host=process.env.POSTHOG_INGESTION_HOST;
if(!/^phc_[A-Za-z0-9_-]{20,}$/.test(token||'')||!['https://us.i.posthog.com','https://eu.i.posthog.com'].includes(host))throw Error('Missing or invalid public PostHog project config');
fs.writeFileSync(path.join(__dirname,'posthog-config.js'),'/* Generated static deployment artifact; public ingestion token, not an admin secret. */\nwindow.HRAFEL_POSTHOG_CONFIG=Object.freeze('+JSON.stringify({enabled:true,host,token})+');\n');
