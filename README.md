# daily constellation

## Cloudflare Workers

The Worker serves the Vite build from `dist` and the daily seed at `/api/puzzle`. In Workers Builds, use `npm run build` as the build command and `npx wrangler deploy` as the deploy command; `wrangler.jsonc` configures the assets directory, so no separate output-directory setting is needed. Add `SECRET_KEY` as a runtime secret in the Worker project's **Settings → Variables and Secrets** (not as a build variable, and never with a `VITE_` prefix).

### [Link to app](https://dailyconstellation.streamlit.app/)

A daily constellation puzzle. Access the app with the link above, hosted as a webpage on [Streamlit](https://streamlit.io/). Instruction and information are located on the app.
