# Portfólio — Bruna Andrade

Portfólio profissional de **Bruna Andrade** — Jornalista, Apresentadora de TV & Filmmaker Mobile.

## Estrutura do Projeto

- `index.html` — Página principal com as 6 seções (Apresentação, Sobre Mim, Reportagem & TV, Audiovisual & Túnel 3D + Marketing Político, Feed Roraima + Insights e Contato).
- `css/tokens.css` e `css/styles.css` — Identidade visual editorial, responsividade mobile e animações.
- `js/data.js` — Dados centralizados de vídeos, textos, métricas e contatos.
- `js/particles.js` — Campo de partículas 3D em `<canvas>` sincronizado ao scroll.
- `js/animations.js` — Carregamento sob demanda de vídeos, túnel 3D com GSAP ScrollTrigger, Lenis e modais.
- `assets/` — Foto de perfil, vídeos `.mp4`, artes e prints de métricas.
- `vercel.json` — Configuração de cache para vídeos/imagens e cabeçalhos na Vercel.

## Como subir no GitHub

No terminal dentro da pasta do projeto:

```bash
git remote add origin https://github.com/SEU-USUARIO/portfolio-bruna-andrade.git
git push -u origin main
```

## Como importar na Vercel

1. Acesse [vercel.com/new](https://vercel.com/new) e conecte sua conta do GitHub.
2. Selecione o repositório `portfolio-bruna-andrade`.
3. Em **Framework Preset**, deixe **Other** (site estático — não precisa de comando de build nem `Output Directory`).
4. Clique em **Deploy**.
