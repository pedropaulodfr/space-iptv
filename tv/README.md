# Space IPTV — app da TV (Tizen)

Aplicativo Tizen/Samsung (perfil `tv-samsung`) que usa o mesmo núcleo `tv/js`
compartilhado com o app desktop/web.

## Versão e metadados

- Versão atual: **1.1.1** (`tv/config.xml`).
- Tela de detalhes de filme/série mostra:
  - ano;
  - classificação indicativa (badge âmbar);
  - gênero;
  - **duração** (M3U, Xtream ou fallback TMDb; séries mostram “min/ep”);
  - avaliação (`★ nota`).
- O visual da TV usa badges de 16px (`body.tv`) e margens dentro de
  `@supports not (gap: 1px)`, porque o Chromium 69 da TV não suporta `flex gap`.

## Empacotar e instalar

```powershell
# apenas empacotar -> dist\tv\SpaceIPTV.wgt (assinado com AltLauncherProfile)
powershell -NoProfile -ExecutionPolicy Bypass -File tools\package.ps1

# instalar por cima na TV (modo desenvolvedor + sdb conectado)
powershell -NoProfile -ExecutionPolicy Bypass -File tools\package.ps1 -Install

# instalar e abrir
powershell -NoProfile -ExecutionPolicy Bypass -File tools\package.ps1 -Install -Run
```

- O WGT é gerado em `dist\tv\SpaceIPTV.wgt`; o SHA-256 fica em
  `dist\tv\SHA256SUMS.txt`.
- Sempre use o perfil `AltLauncherProfile`: a TV recusa atualização com outro
  certificado de autor.
- No modo desenvolvedor da TV, informe o IP deste PC em
  **Configurações → Geral → Modo Desenvolvedor** e reinicie a TV; depois
  `sdb connect <IP-DA-TV>:26101`.

## Verificação sem TV

`desktop/test/tmp/tv-harness.js` (ignorado pelo git) carrega `tv/` no Edge com
um stub de APIs Samsung, injeta uma lista de teste e valida o detalhe em
1920×1080. Também é possível usar o app web com o mesmo núcleo.
