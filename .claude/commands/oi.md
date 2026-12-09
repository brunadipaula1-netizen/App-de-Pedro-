---
description: Passo a passo do início para mexer e ajustar o assistente de IA
---
Responda em português, sem abertura, e mostre ao usuário este passo a passo para conseguir mexer no assistente de IA (pasta `public/assistente/` e rota `/api/assistente` em `server.ts`):

1. Abrir uma sessão do Claude Code (claude.ai/code ou app do Claude) ligada ao repositório `App-de-Pedro-`.
2. Pedir o ajuste em português. Exemplos: "deixa a voz mais rápida", "muda a cor", "faz ele responder mais curto".
3. O Claude edita os arquivos e envia para a branch `claude/dazzling-ride-igdxe7`.
4. Se o assistente já estiver hospedado, publicar de novo (deploy) para a versão nova aparecer. No iPhone, fechar e abrir o app.
5. Testar e voltar com o que ficou ruim.

Explique também que a chave `GEMINI_API_KEY` fica só no servidor, nunca no código nem na conversa.
