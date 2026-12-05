# Space IPTV Desktop — Relatório de testes (última execução)

Data: 2026-11-16 · Branch: `feat/desktop-app` · Windows 11 build 26300 x64 · Node 24.19
Electron **40.6.0** (o 45.x crasha nesta build do Windows — ver Observações de ambiente)

> Evidências reproduzíveis: comandos abaixo, capturas em `dist/desktop-shots/`
> (fora do git por decisão do repo: `dist/` é ignorado).

## 1. Suíte automatizada (`cd desktop; npm test`)

**Resultado: 188 testes (`node --test "test/**/*.test.js"`): 183 pass, 5 skip, 0 falhas.**

| Arquivo | Cobre |
|---|---|
| `test/unit/config.test.js` | config JSON atômica, porta persistida, downloadsDir (env/config/registro/padrão), validação de pasta, cache de usuário offline |
| `test/unit/paths.test.js` | sanitização de nomes, colisão `(2)`, containment lexical/realpath, nomes reservados do Windows, traversal |
| `test/unit/manifest.test.js` | manifesto/índice atômicos, `.bak`, corrupção tolerada, reconstrução, remoção gerenciada |
| `test/unit/media-proxy.test.js` | Range/206, rewrite de playlist, allowlist, sem cookies upstream, timeouts |
| `test/unit/autostart.test.js` | login item per-user, padrão desligado, remoção ao desativar, `SPACE_NO_AUTOSTART` |
| `test/unit/epg-parse.test.js` | XMLTV incremental: gzip, fusos (+0000/-0330/+0200), CDATA/entidades, dedupe, truncado, vazio/inválido |
| `test/unit/epg-default.test.js` | fonte pública de EPG padrão no config, validação de URL, precedência M3U/Xtream/padrão/desligado, credenciais fora do estado/cache, allowlist |
| `test/unit/downloads-dir-repair.test.js` | leitura do registro preservando acentos, rejeição de caminho com U+FFFD, reparo/merge da pasta antiga corrompida (`V\uFFFDdeos` → `Vídeos`) |
| `test/integration/server.test.js` | servidor interno: `/api/admin/*` **403 sem tocar no upstream**, reescrita Origin/Referer/Host, Cookie repassado, Set-Cookie sem Domain/Secure, 401/403/502/timeout, Host inválido 400, traversal, `/_hosts`, `/_epg/source`, `/media-proxy` |
| `test/integration/media-epg.test.js` | EPG fim a ponta (`/_epg/source` gzip → parser → cache/TTL), MP4 idêntico e Range/206 |

Testes de núcleo compartilhado (não-regressão):

```text
node tools/test-m3u.js      -> M3U OK (4 canais, 1 filme, 1 série) + inválida + 100k itens
node tools/test-resume.js   -> TODOS OS 27 TESTES PASSARAM
node tools/test-health.js   -> TODOS OS 57 TESTES PASSARAM
```

## 2. E2E de UI no Electron real

Comando (runner via CDP, sem dependências; usa backend de teste local em
`127.0.0.1:8789` e a conta de teste isolada da branch Neon `desktop-tests`):

```powershell
node scripts/e2e-ui.js --electron <electron.exe> --shots --offline-proof
```

**Resultado: 35/35 verificações PASS** na execução final
(`--shots --offline-proof --with-autostart`). Evidências capturadas em `dist/desktop-shots/`:

| Verificação | Resultado |
|---|---|
| login real com a conta de teste (cookies HttpOnly no `session.defaultSession`) | PASS |
| sidebar na ordem exata, **sem "Administração"** | PASS |
| HUD com usuário; sem qualquer menção a admin | PASS |
| **palco preenche a janela**: `fill-stage`, `App.stageFit.fill=true`, sem faixas laterais | PASS (1350×681 → escala 0,703) |
| **layout compacto**: HUD encostado nas bordas (margem ~8px de projeto) e hints no fim da janela | PASS (HUD x=6..1344 em 1350; hints a 5,6px do fim) |
| mover o mouse sobre a grade **não rola sozinho** (`scrollTop` 0→0) | PASS |
| roda do mouse navega/rola a grade (0→1247) | PASS |
| **barra de rolagem visível** na grade (altura do polegar proporcional) | PASS |
| **arrastar a barra de rolagem** move a grade (1247→3355) | PASS (captura `16-barra-rolagem-filmes.png`) |
| importação M3U (mesmo parser da web) + catálogo | PASS |
| `#EXTM3U url-tvg` preservado (parser estendido) | PASS |
| EPG XMLTV via `/_epg/source` (host LAN no allowlist) | PASS |
| tela **Guia** com grade de programas + marca "Agora" | PASS (captura `07-guia-epg.png`) |
| TV ao vivo com "Agora/A seguir" e botão Guia | PASS (captura `02-tv-ao-vivo.png`) |
| Configurações com pasta de downloads/EPG/autostart | PASS (captura `08-configuracoes.png`) |
| Configurações com a ação **Fonte de EPG padrão** | PASS |
| **EPG público padrão** (EPGShare01 BR1 real): 215 canais / 22.644 programas em ~1,6–2,7 s | PASS |
| `tvg-id` com prefixo casa por alias (`SBT.br` → "Meu Coração é Teu") | PASS |
| captura do Guia com o EPG público real (`15-guia-epg-br1.png`) | PASS |
| **Iniciar com o Windows desligado por padrão** | PASS |
| autostart liga (Run key criada) e desliga (Run key removida) | PASS (`--with-autostart`) |
| download MP4 pelo fluxo da UI | PASS |
| download **HLS empacotado** (variantes 1080p/720p) | PASS |
| playlist HLS offline servida localmente | PASS (200, `#EXTM3U`) |
| reprodução offline do MP4 real (decodifica, `readyState=4`, 10,03 s) | PASS |
| **prova offline real**: Wi-Fi desconectado + mock provider e servidor de mídia parados | PASS (captura `13-player-offline-sem-internet.png`) |
| Wi-Fi reconectado depois do teste | PASS |
| exclusão remove os 2 downloads e os arquivos gerenciados | PASS |
| console do renderer sem erros inesperados | PASS |

### Prova offline (detalhe)

O E2E baixa um MP4 real (788.493 bytes) servido na LAN, desconecta o Wi-Fi
(`netsh wlan disconnect`) e **fecha** o mock provider e o servidor de mídia.
A reprodução abre `http://127.0.0.1:<porta>/offline/<id>/video.mp4`
(Range/206, arquivo local) com `navigator.onLine === false` e
`video.readyState === 4`, `duration ≈ 10,03 s`. Em seguida o Wi-Fi é
reconectado (o script só termina depois de confirmar a internet de volta).
Isso comprova: **download + reprodução offline não dependem do backend,
do Cloudflare nem de internet**.

## 2.1 Auditoria visual/usabilidade/acessibilidade com Playwright

```powershell
cd desktop; npm run audit:playwright
# gera desktop/docs/PLAYWRIGHT-AUDIT.md + capturas dist/desktop-shots/pw-*.png
```

**Resultado: 34/34 PASS** (Playwright via `_electron`, sem baixar navegador — usa o
Electron do app). Cobre, no app real e com login/lista mock:

| Área | O que foi verificado | Resultado |
|---|---|---|
| visual | palco preenche a janela (fill), layout compacto (~8px), conteúdo até o fim, sem rolagem horizontal | PASS |
| usabilidade | barra de rolagem visível (trilha+polegar), polegar ≥12×40 renderizados, z-index 45 acima dos cards, acessível com o mouse sobre o último cartão, clique na trilha e arrasto; **tela Baixados mostra os itens (sem skeleton eterno)** | PASS |
| acessibilidade | alvos do HUD/menu ≥44px renderizados; contraste de texto ≥4.5:1 (amostras: 7,32:1 e 18,79:1); polegar com 7,32:1; `role="scrollbar"`+nome+`aria-valuenow/valuetext` na árvore de acessibilidade; barra focável (Tab) e operável por PageDown/Home; foco visível nas setas; `prefers-reduced-motion` desliga animações; botões do Guia ≥44px | PASS |

Observações registradas no relatório: a barra é um controle próprio (não nativo),
com hit-area de 24px de projeto (~17px reais) — abaixo dos 44px do checklist de
toque, mas acessível por clique, arrasto, roda e teclado; os controles principais
foram compensados para ≥44px renderizados por causa da escala do palco (~0,71).



## 2.2 Correções da rodada 5 (pasta com nome corrompido + tela Baixados)

Dois bugs reportados com download real:

1. **Pasta "V\uFFFDdeos"**: a versão anterior lia `reg query` como UTF-8; no
   Windows pt-BR o "í" virava U+FFFD e o app criava `D:\V\uFFFDdeos\Space IPTV`
   em vez de usar `D:\Vídeos\Space IPTV` (do instalador). Correção: o registro é
   lido via `reg export` (UTF-16LE) com fallback PowerShell UTF-8; caminhos com
   U+FFFD são rejeitados; e no boot o app **move automaticamente** o conteúdo da
   pasta corrompida para o caminho correto (rename ou merge, sem sobrescrever
   arquivo existente) — coberto por 6 testes unitários e testado com a chave real
   do registro (`D:\Vídeos\Space IPTV`, sem U+FFFD).
2. **Tela Baixados em skeleton eterno**: a classe `is-loading` era alternada no
   `#screen` em vez do `.dl-screen`; o CSS escondia a lista e mostrava o skeleton
   mesmo depois de a lista carregar (contagens do HUD/chips apareciam). Correção:
   a classe agora é aplicada no elemento da tela (`screenEl`), com timeout de 5 s
   na carga e destravamento por eventos de progresso. Coberto no Playwright
   (adiciona um download real, abre Baixados e exige linhas visíveis, sem
   skeleton).

## 2.3 Instalador lembra as pastas, HUD sem tela cheia e barras de rolagem

- **Reinstalação/atualização sem repetir pastas** (1.0.5): o instalador grava
  `HKCU\Software\Space IPTV Installer` (`InstallDir` e `DownloadsDir`), chave que
  **sobrevive à desinstalação**. No `customInit` usa a preferência persistida; se
  não existir (upgrade de versão antiga), descobre a pasta pela chave de
  desinstalação do Windows (`InstallLocation`/`UninstallString`). Validado:
  instalação em pasta custom → desinstalação (pasta apagada) → reinstalação sem
  digitar nada volta para a mesma pasta e mantém a pasta de downloads. O app
  atualiza a preferência quando o usuário troca a pasta em Configurações.
- **HUD sem botão de tela cheia** (1.0.5): botão `#hud-fs` e item do menu Exibir
  removidos. O botão do **player** continua: 1.0.6 passou a alternar a tela cheia
  da **janela nativa via IPC** (`space:window:toggle-fullscreen`, `win.setFullScreen`),
  com o ícone sincronizado e **Esc saindo da tela cheia sem fechar o vídeo**.
  Coberto no Playwright (janela `isFullScreen()` + rótulo do botão + Esc).
- **Hover na Home** (1.0.7): mover o mouse pelas faixas verticais não rola mais a
  tela. A ponte de ponteiro usava `walkTo()` ao entrar numa faixa ainda não
  focada, e na Home isso disparava `key('down')`/`scrollTo()` repetidamente
  (mesmo sintoma que antes existia na grade de filmes/séries). Agora o hover só
  atua na faixa que já está em foco; o Playwright verifica que o
  `home-track` (transform) e o `scrollY` ficam parados ao passar o mouse por
  todas as faixas visíveis.- **Barras de rolagem** (1.0.6): grade com barra fina e bem visível (11,4px
  renderizados, polegar 10px) e **categorias mais finas** (8,5px, polegar 6,4px).
  O clique na trilha agora considera a altura do polegar (posição correta ~35%);
  a ponte de ponteiro ignora o ponteiro sobre a barra (não foca o card embaixo) e
  o scroll é reafirmado por ~0,5 s após recriar as linhas virtualizadas
  (`overflow-anchor: none`), eliminando o salto de ~1 linha ao arrastar/clicar/
  usar Home — o bug relatado na barra dos filmes.
## 2.4 Metadados de filme/série (classificação, gênero e avaliação)

- **Campos**: itens de catálogo passaram a aceitar `age` (classificação),
  `g` (gênero) e `r`/`rMax` (nota e escala). São opcionais — catálogos em cache
  antigos continuam funcionando.
- **Xtream**: lista de filmes/séries e `get_vod_info`/`get_series_info` agora
  aproveitam `mpaa_rating`/`age`, `genre`, `rating` e `rating_5based`
  (normalizados pelo helper `tv/js/core/meta.js`).
- **M3U**: gênero vem da categoria quando ela é plausível (`Filmes | Ação` →
  “Ação”; “Filmes”/“Lançamentos” são ignorados). Nota/classificação vêm do TMDb
  (gêneros por `genre_ids`, certificação BR/US por `release_dates`/
  `content_ratings`) e o cache é versionado (`v:2`, 30 dias). Offline ou sem
  dado: o badge correspondente não aparece.
- **UI**: tela de detalhes mostra, na ordem, ano · **classificação** (badge
  âmbar) · **gênero** · duração · **★ nota** (azul), com `aria-label`
  (“Classificação indicativa: 12”, “Avaliação: 7,8 de 10”); cards mostram
  gênero (inclusive fallback de categoria M3U) e “★ nota” quando o provedor já
  entrega a nota. Nenhum badge vazio/“0”.
- **Testes**: `desktop/test/unit/meta.test.js` (6 casos: idade, escala 10/5,
  gêneros/limite, TMDb, `fromXtreamInfo`, precedência provedor > TMDb >
  categoria) e 5 novos checks no Playwright (badges de idade/gênero/nota,
  aria, fechamento e “sem metadados não inventa”). Mock Xtream atualizado com
  `mpaa_rating`, `genre`, `rating`/`rating_5based`.
## 2.5 Duração e ajustes de layout na TV

- **Duração** no detalhe agora vem de: `it.d` (M3U, segundos) → `duration` do
  `get_vod_info` (HH:MM:SS) → `episode_run_time` da série → fallback TMDb
  (`/movie/{id}` ou `/tv/{id}`, cache 30 dias) quando o provedor não informa.
  Formatos normalizados: “1 h 50 min”, “45 min”, “45 min/ep” para séries.
- **TV (Chromium 69)**: `flex gap` não existe nesse motor, então capa/título,
  botões e badges ficavam colados. Foram adicionadas margens dentro de
  `@supports not (gap: 1px)` (só o motor antigo aplica; navegadores modernos
  usam o gap normal, sem dobrar). Pacote Tizen **1.1.1** instalado na TV.
## 3. Segurança / embalagem

```text
node scripts/check-secrets.js --dist  -> OK, 90 arquivos de texto, 0 segredo/escopo indevido
```

- sem `web/js/screens/admin.js` no renderer (build exclui);
- sem `.dev.vars`, `.env`, certificados, connection strings ou tokens no pacote;
- proxy interno só em `127.0.0.1`, nega `/api/admin/*` (403) e hospeda allowlist;
- CSP restritiva por header + meta, sem `unsafe-eval`;
- `contextIsolation`/`sandbox` ligados, `nodeIntegration` desligado, preload mínimo.

## 4. Instalador NSIS

```powershell
cd desktop; npm run dist
# -> dist/desktop/SpaceIPTV-Setup-1.1.1.exe
```

Instalação/desinstalação per-user (sem UAC) verificada nesta máquina com o
`.exe` copiado para `%TEMP%` (ver seção 5). A pasta de downloads **não** é
apagada no uninstall por padrão (há opção explícita).

### Evidência da execução

- Instalação silenciosa (`/S`): resultado, diretório instalado e atalhos na seção 5.
- App instalado abre e responde no servidor interno (`--smoke` do binário instalado).
- Desinstalação silenciosa: atalhos/autostart/cache removidos, pasta de downloads
  preservada.

## 5. Instalação limpa / desinstalação — evidência desta máquina

Executado a partir de `%TEMP%` (instalador copiado, como manda o ambiente).
Estado anterior de testes (instalação antiga apontando para uma pasta temporária)
foi removido antes — o teste abaixo é de uma instalação **limpa** per-user:

```text
instalador_sha256: be22074b1b14c315deaa8b1dfbea06b61f7e1b78c92baa6c2fb973e6d7142909
instalador_bytes: 104101277

=== 0. estado limpo ===
run_space_iptv: (ausente)   run_space_iptv_desktop: (ausente)
registry_app: ausente       uninstall_key: (ausente)

=== 1. instalacao silenciosa (/S) ===
install_exit: 0
display_name: Space IPTV     display_version: 1.1.1     publisher: Space IPTV
install_dir: C:\Users\pedro\AppData\Local\Programs\Space IPTV   (per-user, sem admin)
app_exe: True                app_asar: True
shortcut_desktop: True       shortcut_startmenu: True
autostart_run_key_apos_install: (ausente)   <- desligado por padrão
downloads_registro: C:\Users\pedro\Videos\Space IPTV

=== 2. smoke do app INSTALADO ===
smoke_exit: 0
smoke_stdout: SPACE_SERVER=http://127.0.0.1:44002
smoke_stderr_erros: (nenhum)

=== 3. desinstalacao silenciosa (/S) ===
uninstall_exit: 0
install_dir_apos: removido        uninstall_key: removido
shortcuts: removidos              autostart: ausente
downloads_marker_preservado: True <- arquivo de teste em %USERPROFILE%\Videos\Space IPTV
downloads_pasta_preservada: True  <- requisito: não apagar downloads do usuário
appdata_cache_apos: False         <- cache/config do app removido
downloads_registro_apos: ausente
```

### Nota sobre o ciclo de instalação

Nesta rodada o ciclo completo foi validado para a 1.0.5 com um teste dedicado de
**memória de pastas**: instalação em pasta custom → desinstalação (a pasta é
apagada) → nova instalação **sem digitar caminhos** volta para a mesma pasta de
instalação e mantém a pasta de downloads. O instalador final foi então aplicado
na instalação real do usuário mantendo `D:\Arquivos de Programas\Space IPTV` e
`D:\Vídeos\Space IPTV` (chave persistente + migração dos downloads antigos).
Observação: a **página "Pasta de downloads"** do instalador é a única parte que
exige interação (escolher pasta); em instalação silenciosa o padrão é usado e o
app lê o caminho do registro em `HKCU\Software\Space IPTV`. A escolha
interativa foi validada pela leitura do registro e pela lógica do
`installer/space-iptv.nsh` (a página roda antes do `instfiles` e grava a chave);
o teste acima confirma que o app usa o valor do registro.

## 6. Observações de ambiente (não são defeitos do produto)

1. **Electron 45.x crasha** nesta build do Windows 11 (26300) com
   `0xC0000005` mesmo em app mínimo; o projeto foi pinado em **40.6.0**, que roda.
2. O sandbox da sessão do agente **bloqueia executar binários de dentro do
   workspace** (Electron/Chromium → APPCRASH; o mesmo `.exe` copiado para fora
   roda). Por isso smoke/E2E usam `--electron <caminho externo>` e o instalador
   é executado de `%TEMP%`. Em uma máquina normal, `npx electron .` funciona.
3. O backend de teste usa `tools/pages-runner.js` contra a branch Neon
   isolada `desktop-tests` (dados de teste: `desktop.user@example.com` /
   `desktop.admin@example.com`). Credenciais em `desktop/test/tmp/env.json`
   (gitignored) — nunca versionadas. A branch pode ser apagada no console do Neon
   quando não for mais necessária.
4. Os fixtures de EPG próprios (`desktop/test/fixtures/xmltv-*`) usam data fixa;
   o mock provider de integração/E2E gera XMLTV relativo ao "agora" para o Guia
   cobrir a janela atual. O download do XMLTV tem **timeout total de 90 s**
   (fonte pública lenta não deixa o guia "carregando" para sempre).
5. **Fonte pública de EPG** (`EPGShare01 BR1`, `https://epgshare01.online/...`) é
   um serviço de terceiros, sem SLA; o app guarda cache (12/24/48 h) e o usuário
   pode trocar/desligar em Configurações. IDs do BR1 vêm prefixados
   (`São.Paulo/SP..SBT.br`); o app casa por alias (sufixo após `..`/`/`) e por
   nome normalizado — sem isso o `tvg-id="SBT.br"` não casaria (corrigido e
   coberto no E2E).
