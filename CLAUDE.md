# Contexto do projeto (leia antes de tudo)

O usuário fala português do Brasil. Responda sempre em português, direto, sem abertura.
Este repositório tem o app Planta SOS (não mexer) e o trabalho do assistente de IA do usuário.

## Objetivo
O usuário quer refazer e melhorar o seu assistente de voz, chamado **Liu** (baseado no J.A.R.V.I.S.,
adewaskar/jarvis, MIT), e **rodar no computador dele** (Windows, máquina "BrunaCruz"). Só no computador:
no iPhone o Safari bloqueia o microfone fora de localhost/HTTPS e dentro do Claude, e o usuário não quer
hospedar nada nem usar texto. Ele não quer Pix/WhatsApp automáticos sem confirmação.

## O que existe aqui
- `public/assistente/` e rota `/api/assistente` em `server.ts`: PWA simples de voz (Gemini, streaming).
- `artefato/` e `jarvis-pt/`: versões publicadas como artefatos do Claude (Jarvis em português, tela de reator).
  Funcionam, mas sem voz de entrada no iPhone (dictation não existe no Safari iOS).
- `.claude/commands/oi.md` e `aí.md`: comandos do usuário (passo a passo inicial / o que fazer agora).
- Clone de referência do Jarvis original, se precisar: `git clone --depth 1 https://github.com/adewaskar/jarvis`
  (leitura anônima funciona).

## O Liu (o que o usuário descreveu e mostrou em 5 fotos)
- Chamar: "E aí, Liu", ou duas palmas. Chama o usuário de Pedro. Responde em português, rápido.
- Bolinha de partículas com órbitas: branca em espera, amarela ouvindo, vermelha falando. Abertura de filme.
- Descansar ("tchau, pode descansar") e acordar. Comandos sem nome: "fechar mapa", "fechar imagens", "fecha o holograma".
- Aparência por voz: cor da tela, forma da bolinha, objetos orbitando, efeitos; "restaura a tela".
- Câmera: "abre/fecha a câmera" (sem mostrar a imagem), "o que é isso?", "lê isso"; mãos controlam o mapa (tecla G).
- Atalhos: barra de espaço fala sem nome, Esc fecha o holograma. Abas no canto (YouTube, Google, WhatsApp).
- Pesquisa na internet, fotos ao lado nas respostas, "imagens de..." em tela cheia, vídeo que abre tocando.
- Mapa de satélite de qualquer lugar. Tempo em Recife e resumo do dia na primeira chamada.
- Mensagens: confere o texto, abre WhatsApp/e-mail na conversa certa e o usuário aperta Enviar.
  Contatos vêm do arquivo "Contatos do Léo.txt". Lembretes e rotinas por voz.
- Compras: acha links e preços, nunca compra.

## Problemas vistos nas fotos (corrigir)
1. Painel de ofertas cobre o texto da resposta.
2. Falta espaço entre frases ("sociais.Aí estão").
3. Grade de 8 imagens desperdiça tela (imagem pequena no meio do cartão).
4. Aviso de microfone minúsculo, vermelho, em inglês, colado no estado.
5. Nome "LIU" pequeno e apagado.
6. Preços de ofertas podem estar errados; marcar como estimativa ou só mostrar o que foi lido.
7. Mapa sem marcador do lugar.

## Estado e bloqueios
- A pasta do computador (Remote Control, máquina BrunaCruz, pastas 1, 2, 3, Projetos) aparece como
  "not_available" para sessões na nuvem. Se a próxima sessão for aberta direto numa pasta do computador,
  ela já tem acesso e pode instalar localmente.
- O código-fonte do Liu está só no PC do usuário. Sem ele aqui, a base é o clone do Jarvis original.
- Próximo passo: ver o código do Liu (pasta local ou repositório privado no GitHub, sem .env, chaves
  nem lista de contatos), corrigir os 7 pontos acima, traduzir/manter em português e entregar para rodar no PC
  com `npm install` e `npm start`, abrindo http://localhost:5173 no Chrome.

## Regras combinadas
- Nunca pedir nem guardar chaves ou senhas na conversa. Pix/dinheiro: só preparar e pedir confirmação.
- Branch de trabalho: `claude/dazzling-ride-igdxe7`. Não criar pull request sem o usuário pedir.
