# Space IPTV Desktop — auditoria Playwright (visual, usabilidade e acessibilidade)

Gerado por `node scripts/audit-playwright.js` em 2026-12-05T00:59:10.736Z.

Ambiente: Windows 11 x64 · Electron 40.6.0 · Playwright (playwright-core) via `_electron` · backend de teste `http://127.0.0.1:8789`.

Resumo: **34/34 verificações PASS**.

| Área | PASS | FAIL |
|---|---|---|
| login | 1 | 0 |
| usabilidade | 16 | 0 |
| visual | 7 | 0 |
| acessibilidade | 10 | 0 |

## Verificações

| Resultado | Área | Verificação | Detalhe |
|---|---|---|---|
| PASS | login | login real e shell carregado | `` |
| PASS | usabilidade | lista importada e grade rolável | `{"live":2,"movie":60}` |
| PASS | visual | palco preenche a janela (fill) | `{"scale":0.7114583333333333,"width":1366,"height":768,"designHeight":1079.4729136163983,"fill":true}` |
| PASS | visual | layout compacto (margem ~8px de projeto) | `{"left":5.691666603088379,"top":5.691666603088379,"right":1360.3083658218384,"bottom":51.22499942779541}` |
| PASS | visual | conteúdo vai até o fim da janela | `hints bottom=762 / 768` |
| PASS | visual | sem rolagem horizontal da página | `1366 <= 1366` |
| PASS | usabilidade | hover na Home não rola a tela sozinha | `{"before":"translate3d(0px, 0px, 0px)","after":{"transform":"translate3d(0px, 0px, 0px)","rowTransform":"translate3d(0px, 0px, 0px)","scrollY":0},"pontos":3}` |
| PASS | acessibilidade | alvos de clique do HUD/menu com >= 44px | `8 medidos` |
| PASS | acessibilidade | contraste de texto >= 4.5:1 nas amostras | `[{"key":"hints","ratio":7.32,"fontSize":"15px","color":"rgba(245, 247, 255, 0.62)"},{"key":"caption","ratio":7.32,"fontSize":"15px","color":"rgba(245, 247, 255, 0.62)"},{"key":"badge","ratio":18.79,"fontSize":"14px","color":"rgb(245, 247, 2` |
| PASS | usabilidade | barra de rolagem visível na grade | `{"scrollHeight":5040,"clientHeight":963}` |
| PASS | usabilidade | polegar da barra tem tamanho utilizável (>=8x40 renderizados) | `{"left":1349.636474609375,"top":56.916664123535156,"width":9.9603271484375,"height":130.9083251953125,"bg":"rgba(245, 247, 255, 0.62)","outline":"0px","tabIndex":0,"ariaHidden":"false"}` |
| PASS | visual | barra acima dos cards (z-index >= 40) | `45` |
| PASS | acessibilidade | barra focável por teclado quando visível | `{"tabIndex":0,"ariaHidden":"false"}` |
| PASS | visual | barra das categorias é mais fina que a da grade | `{"catBar":{"w":8.5,"h":672.3},"catThumb":{"w":6.4,"h":22.8},"gridBar":{"w":11.4,"h":685.1},"gridThumb":{"w":10,"h":130.9}}` |
| PASS | visual | polegar das categorias não fica grosso | `{"w":6.4,"h":22.8}` |
| PASS | acessibilidade | contraste do polegar >= 3:1 (componente de UI) | `ratio=7.32 bg=rgba(245, 247, 255, 0.62)` |
| PASS | usabilidade | barra acessível mesmo com o mouse sobre o último card | `hit=vl-scrollthumb` |
| PASS | usabilidade | clique na trilha rola a grade | `0 -> 4077` |
| PASS | usabilidade | clique na trilha cai na posição certa (~35%) | `ratio=0.35` |
| PASS | usabilidade | arrastar o polegar rola a grade | `1427 -> 591 armed={"armed":true,"cls":"vl-scroll on drag"}` |
| PASS | acessibilidade | barra expõe aria-valuenow/valuetext | `{"top":591,"value":"591","text":"14% da lista"}` |
| PASS | acessibilidade | barra navegável por teclado (PageDown/Home reais) | `{"focused":true,"before":591,"afterPage":1011,"afterHome":0}` |
| PASS | acessibilidade | árvore de acessibilidade tem scrollbar nomeado | `name=Rolar a lista props=focusable=true,focused=true,settable=true,orientation=vertical,valuemin=0,valuemax=4077,valuetext=0% da lista,controls=vl-list-4` |
| PASS | usabilidade | tela Baixados mostra os downloads (sem skeleton eterno) | `{"dlScreen":{"screens":1,"loading":false,"cls":"dl-screen","rows":1,"skeletonVisible":false,"skelDisplay":"none","listDisplay":"block","summary":"1 item • 96,0 KB","empty":"Carregando downloads...","text":"BA\nBaixados Auditoria\nConcluído\` |
| PASS | usabilidade | detalhe mostra classificação indicativa | `{"age":{"text":"12","cls":"badge age","aria":"Classificação indicativa: 12","title":""},"badges":[{"text":"2026","cls":"badge","aria":null,"title":""},{"text":"12","cls":"badge age","aria":"Classificação indicativa: 12","title":""},{"text":` |
| PASS | usabilidade | detalhe mostra gênero | `{"text":"Ação, Aventura","cls":"badge genre","aria":"Gênero: Ação, Aventura","title":"Ação, Aventura"}` |
| PASS | usabilidade | detalhe mostra avaliação | `{"text":"★ 7,8","cls":"badge rating","aria":"Avaliação: 7,8 de 10","title":"Avaliação: 7,8/10"}` |
| PASS | usabilidade | detalhe fecha após inspecionar metadados | `` |
| PASS | usabilidade | sem metadados não inventa badges | `[]` |
| PASS | usabilidade | botão de tela cheia do player funciona (janela nativa) | `{"opened":{"ok":true,"id":"d333d24c-9c93-4398-82e4-a57c418f6bc1"},"nativeFs":true,"ui":{"flag":true,"label":true}}` |
| PASS | usabilidade | Esc sai da tela cheia do player sem fechar o vídeo | `{"exited":true,"playerOpen":true,"flagOff":true}` |
| PASS | acessibilidade | foco visível ao navegar por teclado (setas) | `{"cls":"card poster focused","border":"rgba(99, 154, 255, 0.918)","glow":true,"w":154.54429626464844,"h":254.99807739257812}` |
| PASS | acessibilidade | prefers-reduced-motion desliga animações decorativas | `{"duration":"0s","iteration":"1"}` |
| PASS | acessibilidade | botões do Guia com >= 44px renderizados | `[{"w":83.5518798828125,"h":45.53333282470703},{"w":103.8394775390625,"h":45.53333282470703}]` |

## Capturas

- `dist/desktop-shots/pw-00-login.png`
- `dist/desktop-shots/pw-01-inicio.png`
- `dist/desktop-shots/pw-02-grade-barra-rolagem.png`
- `dist/desktop-shots/pw-05-baixados.png`
- `dist/desktop-shots/pw-06-detalhe-metadados.png`
- `dist/desktop-shots/pw-03-live.png`
- `dist/desktop-shots/pw-03-movies.png`
- `dist/desktop-shots/pw-03-series.png`
- `dist/desktop-shots/pw-03-search.png`
- `dist/desktop-shots/pw-03-favs.png`
- `dist/desktop-shots/pw-03-settings.png`
- `dist/desktop-shots/pw-04-guia.png`

## Observações

- A barra de rolagem é um controle próprio do jogo/app (não nativo); a área útil do polegar é ~14px de projeto, com trilha clicável de 24px — abaixo dos 44px do checklist de toque (exceção aceita para scrollbars, que continuam acessíveis por arrasto, clique, roda e teclado).
- O palco é escalado (~0,70 em 1366×768), por isso os tamanhos de projeto foram compensados para os controles principais renderizarem >= 44px.
- EPG/lista usam mock provider local; o login é real contra o backend de teste isolado.
