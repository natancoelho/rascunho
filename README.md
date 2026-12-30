<img src="app/icone.svg" width="88" alt="Logo do Rascunho: um lápis entre os sinais de código">

# Rascunho

Bloco de notas para Windows com cara de editor de código.

![Rascunho no tema claro, com cadernos, status e etiquetas à esquerda e uma nota com trechos marcados](imagens/notas.png)

Abre XML e JSON já formatados, com recuo e cores, igual ao Postman. Serve para ler um envelope SOAP ou a resposta de uma API sem colar em outro site.

## Como é

**XML e JSON abrem formatados e coloridos**

![Um pedido em XML no tema escuro](imagens/xml.png)

**Marca-texto: selecione um trecho e escolha a cor**

![Barra de cores do marca-texto sobre o trecho selecionado](imagens/marca-texto.png)

**6 temas: Claro, Escuro, Meia-noite, Grafite, Papel e Tinta**

![Os seis temas do Rascunho](imagens/temas.png)

As notas das imagens são de exemplo.

## O que faz

- Numeração de linhas e cores para XML, HTML, JSON, JavaScript, CSS e Markdown
- Formata (botão «Formatar» na barra de baixo ou Shift+Alt+F) e minifica XML e JSON, sem mexer nos números nem nos textos, e avisa quando o conteúdo tem erro
- Localizar e substituir, ir para linha e paleta de comandos (Ctrl+Shift+P)
- Barra de cima só com o menu «Arquivo» (Abrir, Salvar, Salvar como, Salvar tudo, Renomear, Formatar, Recentes e Imprimir)
- As notas abrem pela barra lateral; dê dois cliques na nota (ou F2) para renomear o título
- O texto quebra na largura da janela e se reorganiza quando ela muda de tamanho
- Barra de categorias (Ctrl+B): cadernos, status e etiquetas. Arraste uma nota para a categoria, ou use o botão direito. O que está aberto fora delas fica em «Sem categoria». Nota organizada fica guardada no Rascunho mesmo sem virar arquivo
- Animações curtas ao organizar, marcar, salvar, formatar e trocar de tema. Somem se os efeitos de animação do Windows estiverem desligados
- Marca-texto em 5 cores: selecione um trecho e escolha a cor, ou ligue a caneta com Ctrl+M. As marcações ficam guardadas no Rascunho, não dentro do arquivo
- 6 temas, cor do texto e cores da sintaxe ajustáveis
- Pode ser o app padrão para .txt, .xml, .json, .log e outros
- Avisa quando sai versão nova e se atualiza com um clique

## Instalar

Baixe o `Rascunho-Setup-x.x.x.exe` em [Releases](../../releases/latest) e execute.

O instalador não tem assinatura digital. Se o Windows mostrar o aviso do SmartScreen, clique em **Mais informações** e depois em **Executar assim mesmo**.

Para abrir arquivos sempre no Rascunho, clique com o botão direito no arquivo e vá em **Abrir com > Escolher outro aplicativo > Rascunho > Sempre**.

## Atalhos

| Ação | Atalho |
|---|---|
| Nova nota | Ctrl+N |
| Abrir | Ctrl+O |
| Salvar / Salvar como | Ctrl+S / Ctrl+Shift+S |
| Formatar | Shift+Alt+F |
| Renomear título | F2 |
| Marcar ou desmarcar o trecho (sem seleção, liga a caneta) | Ctrl+M |
| Localizar / Substituir | Ctrl+F / Ctrl+H |
| Comandos | Ctrl+Shift+P |
| Mostrar ou esconder a barra lateral | Ctrl+B |

## Gerar uma versão nova

O código do app está neste repositório: `main.js`, `preload.js` e a página em `app/index.html`.

1. Aumente o `version` no `package.json` (ex.: 1.2.14).
2. Faça o commit e crie a tag com o mesmo número: `git tag v1.2.14 && git push origin main v1.2.14`.
3. O GitHub Actions (`.github/workflows/release.yml`) monta o instalador `Rascunho-Setup-x.x.x.exe` e publica em Releases. O app instalado avisa e se atualiza com um clique.

No PC, `npm install` e `npm run dist` geram o instalador na pasta `dist/` sem publicar.
