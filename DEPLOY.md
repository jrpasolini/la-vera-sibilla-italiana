# Deploy — checklist (nada disto foi executado)

## 1. Worker `sibilla-ai` (Cloudflare)
1. `npx wrangler login` (conta do Ju).
2. Conferir `wrangler.toml`: `name = "sibilla-ai"`, binding Workers AI `AI`, `workers_dev = false`.
3. Segredos (nunca em arquivo):
   - `npx wrangler secret put ELEVENLABS_API_KEY`
   - `npx wrangler secret put NARRATION_SIGNING_KEY` — ≥ 32 caracteres aleatórios (ex.: `openssl rand -base64 48`)
   - opcional: `npx wrangler secret put DEBUG_TOKEN`
4. Vars: `ELEVENLABS_VOICE_ID` (voz escolhida, gerenciada no dashboard), `ALLOWED_ORIGINS` (origens extras, separadas por vírgula). O `wrangler.toml` usa `keep_vars = true` e não define uma Voice ID vazia, preservando a configuração remota em novos deploys. Não publicar a ID escolhida no código. O endpoint `/narrar` utiliza a voz configurada e o modelo `eleven_v4` por padrão; nenhuma síntese ocorre até o consulente solicitar a narração de uma interpretação autorizada.
5. Rota/subdomínio (ex.: `sibilla-ai.jrpasolini.tech`) no painel ou em `routes`.
6. `npx wrangler deploy` → conferir `GET /health` (`narration: true` só com as duas chaves).
7. Regra de Rate Limiting no painel (o limite em memória é só a primeira linha de defesa).

## 2. Site
1. Preencher `js/config.js` → `workerUrl`.
2. Trocar `VERSION` em `sw.js` a cada release.
3. Render (static site): build `bash scripts/render-build.sh la-vera-sibilla-italiana`, publish `dist`, ou GitHub Pages servindo a raiz.
4. Adicionar a origem final em `ALLOWED_ORIGINS`, se não for `jrpasolini.tech`/`jrpasolini.github.io`.
