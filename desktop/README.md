# Space IPTV Desktop (Windows)

Aplicativo instalável para **Windows 10/11 x64** que reutiliza o mesmo núcleo do
Space IPTV (`tv/js`) e os módulos do app web (`web/js`): mesma identidade visual,
mesmo login, mesmas listas. **O módulo de administração fica só na web.**

- Shell glass/escuro com sidebar (Início, TV ao vivo, Filmes, Séries, Pesquisa,
  Favoritos, Baixados, Configurações), HUD com usuário/sessão e estado de rede.
  O **palco preenche a janela** e usa layout compacto: margem de segurança de 8px
  (em vez dos 48px da TV), altura de projeto reduzida em janelas mais largas que
  16:9 e barra de menu nativa auto-oculta (Alt mostra).
- **Metadados no detalhe**: classificação indicativa, gênero, nota/avaliação e duração vêm do provedor (Xtream) e, quando faltam, do TMDb (gêneros/certificação BR), com cache; M3U usa a categoria como gênero quando é um gênero de verdade.\n- **Barra de rolagem própria** na grade de vídeos (e nas demais listas da tela):
  trilha sempre visível quando a lista rola, polegar claro de 24px com contraste
  alto, clique na trilha e arrasto. Fica acima dos cards (z-index 45) e continua
  clicável com o mouse sobre o último cartão. Também é **focável por teclado**
  (Tab + setas/PgUp/PgDn/Home/End) e expõe `role="scrollbar"`/ARIA para leitores
  de tela; as listas continuam navegáveis por foco e roda do mouse.
- Login igual ao da web (`/api/auth/*`), sessão em cookies HttpOnly no
  `session.defaultSession`, logout limpa cookies e estado offline.
- Importação de lista `.m3u/.m3u8` pelo **seletor nativo do Windows** (leitura no
  processo principal), com o mesmo parser/validação/renomear/substituir/excluir.
- **Downloads offline**: filme MP4 (Range/retomada) e HLS empacotado como pasta
  gerenciada (playlist local + segmentos + chaves AES-128 quando o provedor
  entrega), fila com concorrência 2, pausar/retomar/cancelar/retry, tela
  **Baixados** e reprodução sem internet nem backend.
- **EPG novo**: XMLTV por M3U (`url-tvg`/`x-tvg-url`) ou Xtream (`xmltv.php`),
  gzip, cache em IndexedDB (TTL configurável, padrão 24 h), "Agora/A seguir" nos
  canais e tela **Guia** com timeline (teclado e mouse). Se a lista não informar
  EPG, usa a **fonte pública padrão** `EPGShare01 BR1`
  (`https://epgshare01.online/epgshare01/epg_ripper_BR1.xml.gz`) — trocável ou
  desligável em Configurações; IDs prefixados (ex.: `São.Paulo/SP..SBT.br`) são
  casados por alias com `tvg-id` comuns (`SBT.br`).
- **Iniciar com o Windows** desligado por padrão (per-user, sem administrador),
  bandeja (Abrir/Baixados/Sair), single-instance e posição/tamanho da janela
  lembrados.
- Sem `nodeIntegration`, `contextIsolation`/`sandbox` ligados, CSP restritiva,
  proxy interno só em `127.0.0.1` que **nega `/api/admin/*`**.

## Requisitos

| Item | Versão |
|---|---|
| Windows | 10/11 x64 |
| Node.js (desenvolvimento) | 18+ (testado com 24.19) |
| npm | 9+ |
| Python + Pillow (opcional, só para regerar ícones) | 3.10+ |

O app **não** precisa de FFmpeg, servidor, VPS, Cloudflare Worker ou PC ligado.

## Desenvolvimento

```powershell
cd desktop
npm install                 # Electron 40.6.0 + electron-builder + electron-updater
npm run build:renderer      # copia tv/ + web/ (sem admin) + src/renderer -> dist/renderer
npm start                   # abre o app (builda o renderer antes)
npm run dev                 # idem + DevTools
npm test                    # node --test "test/**/*.test.js"
npm run audit:playwright    # auditoria visual/usabilidade/acessibilidade (Playwright + Electron)
npm run e2e:ui -- --electron <electron.exe> --shots --offline-proof --with-autostart
```

Testes de UI/E2E (sem dependências, via Chrome DevTools Protocol):

```powershell
node scripts/e2e-ui.js --electron "C:\caminho\electron.exe" --shots
node scripts/e2e-ui.js --electron "..." --shots --offline-proof   # desconecta/reconecta o Wi-Fi
```

O E2E usa o backend de teste local em `http://127.0.0.1:8789`
(`node tools/pages-runner.js`) e as credenciais de `desktop/test/tmp/env.json`
(gerado pelo lead, gitignored; nunca commitar).

> **Ambiente de desenvolvimento restrito (importante):** nesta máquina, o
> sandbox da sessão do agente bloqueia executar binários de dentro do workspace
> (Electron dá APPCRASH; o mesmo `.exe` copiado para fora roda). Por isso os
> smoke/E2E usam um Electron externo (`--electron ...`). Em uma máquina normal,
> `npx electron . --smoke` funciona direto. O Electron **45.x crasha** nesta
> build do Windows 11 (26300), então o projeto está fixado em **40.6.0**.

## Instalador (NSIS)

```powershell
npm run dist         # -> ../dist/desktop/SpaceIPTV-Setup-1.1.1.exe
```

- **Reinstalação/atualização não pergunta as pastas de novo**: o instalador grava
  a pasta de instalação e a pasta de downloads em
  `HKCU\Software\Space IPTV Installer` (chave que **sobrevive à desinstalação**).
  O app também atualiza essa preferência quando você troca a pasta em
  Configurações.
- Sem o botão de **tela cheia** no HUD do desktop (herdado da versão web). O botão de
  tela cheia do **player** funciona pela janela nativa (IPC), com Esc saindo da tela
  cheia sem fechar o vídeo. As barras de rolagem são finas: a da grade (~11px) e a
  das categorias ainda mais fina (~8px).- Instalação **per-user** (sem UAC), NSIS com páginas: boas-vindas, destino,
  **Pasta de downloads** (padrão `%USERPROFILE%\Videos\Space IPTV`, valida
  escrita), atalhos (desktop/menu Iniciar), resumo, instalação, conclusão.
- Instalação silenciosa (`/S`) usa o padrão, sem perguntas.
- Desinstalador remove atalhos, autostart e o cache/config do app; **não apaga a
  pasta de downloads** por padrão (há opção explícita no desinstalador).
- O build **não é assinado** (não há certificado no projeto): o Windows
  SmartScreen mostra "Editor desconhecido". Clique em *Mais informações →
  Executar assim mesmo*. Para assinar, veja [`RELEASE.md`](RELEASE.md).

## Onde ficam os dados

| O quê | Caminho |
|---|---|
| Configuração | `%APPDATA%\Space IPTV\config.json` (porta interna persistida, pasta de downloads, EPG TTL, autostart, janela) |
| Cache de sessão | `%APPDATA%\Space IPTV` (cookies do `session.defaultSession`, IndexedDB) |
| Downloads | padrão `%USERPROFILE%\Videos\Space IPTV` (escolhido no instalador/Configurações) |
| Biblioteca offline | `<downloads>/.space-iptv/index.json` + `<downloads>/<item>/manifest.json` |
| Logs | não há log persistente; console só em `--dev` (sem senha/token/cookie) |

Trocar a pasta de downloads **não apaga** os arquivos antigos: o app só passa a
gerenciar a pasta nova (a antiga continua no disco).

> **Migração automática (1.0.4+):** se uma versão anterior criou uma pasta com o
> nome corrompido (ex.: `D:\V\uFFFDdeos\Space IPTV`, "í" virando `�`), ao abrir o
> app os arquivos são movidos automaticamente para o caminho correto do
> instalador (`D:\Vídeos\Space IPTV`) e a pasta inválida é removida quando fica
> vazia. A tela **Baixados** também foi corrigida: ela não fica mais presa em
> skeleton enquanto o download está em andamento.

## Configuração pela interface

**Configurações** (tela compartilhada com a TV/web + ações desktop):

- listas M3U/Xtream (adicionar, por arquivo, editar, excluir, atualizar);
- pasta de downloads (mostrar/alterar/validar);
- cache do guia (12/24/48 h), **fonte de EPG padrão** (URL pública, trocar/limpar)
  e "Atualizar guia agora";
- iniciar com o Windows (**desligado por padrão**) e iniciar minimizado na bandeja;
- fechar minimiza para a bandeja;
- conta: e-mail/papel (sempre "usuário" no desktop), trocar senha, sair.

## Limitações conhecidas

- **Sem MSIX/Microsoft Store** nesta entrega (estrutura de `appId`/ícones já
  compatível para o futuro).
- **Sem módulo admin**: `/api/admin/*` é bloqueado no proxy interno (403).
- **DRM não é contornado**: playlists com SAMPLE-AES/Widevine/PlayReady são
  recusadas com mensagem clara.
- **HLS ao vivo** depende do provedor e do codec suportado pelo Chromium
  embutido; MPEG-TS é reproduzido via `mpegts.js` (vendorizado).
- **EPG** depende de a lista fornecer `url-tvg`/`x-tvg-url` (M3U) ou `xmltv.php`
  (Xtream); sem isso usa a fonte pública padrão (EPGShare01 BR1) — um serviço de
  terceiros, sem SLA e com cobertura parcial (o casamento é por alias/nome).
  A tela Guia mostra estado vazio explicativo quando não há guia.
- Build **não assinado** (SmartScreen) e auto-update apenas **preparado**
  (`electron-updater` + feed GitHub no `electron-builder.yml`), sem publicar.
- Recuperação de senha depende das capabilities do backend (hoje
  `recovery=false`: peça reset ao administrador no site).
- O app usa o site `https://space-iptv.pages.dev` como backend de login/sync
  (configurável por `SPACE_API_ORIGIN` em desenvolvimento).

## Estrutura

```
desktop/
  src/main/       processo principal: janela, servidor interno, proxy /api,
                  media-proxy, downloads/HLS, config, autostart, tray, IPC
  src/preload/    window.space (API mínima via contextBridge)
  src/renderer/   HTML/CSS/JS da camada desktop (shell reaproveita web/js)
  scripts/        build-renderer, ícones, check-secrets, e2e-ui
  installer/      macros NSIS (página da pasta de downloads, uninstall)
  test/           unit, integration, e2e e fixtures (node --test)
  docs/           UI-UX-AUDIT, UI-UX-NOTES, PLAYWRIGHT-AUDIT, TEST-REPORT
  CONTRACTS.md    contratos do time (arquitetura/segurança)
```

## Licença e conteúdo

O Space IPTV é um reprodutor de listas fornecidas pelo usuário. O app não inclui
canais, mídia nem credenciais. Não há telemetria.
