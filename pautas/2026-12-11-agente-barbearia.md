# Roteiro: agente de IA no atendimento de uma barbearia

- **Formato:** 1, demo de app (referências: `videos/referencias/jeanlino/01-app-foco-escuro-15s.mp4` e `03-app-mensagens-pix-28s.mp4`).
- **App fictício:** "Corte Certo", o sistema da Barbearia Lâmina (os dois inventados).
- **Duração:** 27,75 s. Grade de 128 BPM (1 batida = 0,47 s). Os trechos de leitura (notificação, resposta do agente, cartão confirmado) ficaram mais longos a pedido do Kayke.
- **Tela:** 1080x1920. **Sem celular:** nada de barra de status, abas ou a tela inteira do app. Uma peça da interface por vez, grande, no centro de um fundo escuro vazio, e a câmera passa de uma para outra.
- **Paleta única (cor do Kayke em azul):**
  - fundo `#0E0F12` com um leve brilho no centro `#191B21`
  - cartões `#17191E` e `#1F2228`, linhas `#262A31`
  - texto `#F3F1EC`, texto secundário `#8C929C`
  - destaque azul `#2F7BFF` (barras, pílulas, chaves, anéis, brilhos); texto em cima do azul `#FFFFFF`
- **Fontes:** Inter na interface; Poppins nos números grandes e nos textos sobrepostos.
- **Palavra do CTA:** MOTION.
- **Som:** 8 efeitos sintetizados, só nos momentos principais (`sons.txt`, gerado com `motion-kaykehs/scripts/sons.py`). Sem narração. A música entra pelo Instagram; algo eletrônico entre 125 e 130 BPM.

## Cenas

| # | Tempo | O que aparece | Som |
|---|---|---|---|
| 1 | 0 a 1,88 | Agenda de domingo deitada em 3D achata num whip. "11 de 18" horários ocupados conta de 4 a 11; o "10:15 livre" pisca em azul. | whoosh (0,15) |
| 2 | 1,88 a 4,2 | "Sábado 23:47" gigante. A notificação "Corte Certo · Lucas Martins: fala, tem horário amanhã de manhã?" cai por cima e o relógio recua. | notificação (2,50) |
| 3 | 4,2 a 8,4 | Só as bolhas do chat: a pergunta; "digitando..." que vira a resposta do agente, digitada para dar tempo de ler: "Fala, Lucas! Amanhã tenho 09:30 e 10:15 com o Rafa. Corte + barba sai R$ 70,00. Qual fica melhor?"; depois "10:15 fechado". | pop (5,25) |
| 4 | 8,4 a 10,3 | Cartão "Agendado pelo agente · Corte + barba · Dom, 14/12 · 10:15 · com o Rafa · R$ 70,00"; o selo "Confirmado" pula. | sucesso (8,85) |
| 5 | 10,3 a 12,2 | O cartão encolhe e entra na agenda: 10:15 vira "Lucas M. · Corte + barba · Rafa" em azul; 11 → 12 de 18 e R$ 1.085 → R$ 1.155. | encaixe (10,80) |
| 6 | 12,2 a 14,3 | Automações do agente: 4 chaves ligam na batida (lembrete 2 h antes, confirmar presença, pedir avaliação, avisar vaga aberta). | nenhum |
| 7 | 14,3 a 16,6 | "Domingo, 08:15": lembrete automático, a resposta "1" e "Presença confirmada" nascendo de luz. | sucesso (15,50) |
| 8 | 16,6 a 18,9 | "Faltas na semana" de 9 para 3; uma chave se desenha e abre três anéis: 96 atendimentos, 312 mensagens, 6 s de resposta. | nenhum |
| 9 | 18,9 a 20,6 | Gráfico de atendimentos por dia deitado em 3D que levanta; sábado em azul com "Sáb · 21 cortes". | whoosh (18,90) |
| 10 | 20,6 a 22,5 | "Feito 100% com o Claude" digitado. | nenhum |
| 11 | 22,5 a 27,75 | Fechamento: "Me siga", card @kayke.hs com Seguir → Seguindo, "Comente", pílula azul "MOTION", "se quer aprender a fazer motion igual esse". | clique (24,10) |

## Conferência

- [x] Sem celular, sem barra de status e sem abas.
- [x] Uma cor de destaque só (azul `#2F7BFF`).
- [x] Dados realistas com centavos, nomes, horários e números que batem (96 atendimentos em 7 dias = média 13,7).
- [x] "Feito 100% com o Claude" na tela.
- [x] Fechamento com Seguir virando Seguindo e o CTA com MOTION.
- [x] 8 efeitos sonoros, só nos momentos principais.

## Legenda

Comenta MOTION que eu te mando no direct como fazer um motion igual esse com o Claude.

Sábado, 23:47. A barbearia já fechou e o cliente pergunta se tem horário amanhã. Quem responde é o agente de IA: mostra os horários livres, fecha o corte e coloca direto na agenda.

No domingo ele manda o lembrete e confirma a presença. No fim da semana, o relatório mostra tudo o que foi respondido.

Esse motion design foi feito 100% com o Claude, sem After Effects. Cada tela, cada número e cada movimento saíram de código.

Quer aprender a fazer motions assim? Me segue que eu vou mostrando o passo a passo.

#motiondesign #agentedeia #claude #barbearia #inteligenciaartificial
