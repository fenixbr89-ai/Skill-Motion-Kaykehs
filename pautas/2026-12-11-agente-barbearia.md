# Roteiro: agente de IA no atendimento de uma barbearia

- **Formato:** 1, demo de app em tela cheia (referência: `videos/referencias/jeanlino/03-app-mensagens-pix-28s.mp4`).
- **App fictício:** "Corte Certo", o sistema da Barbearia Lâmina (os dois inventados).
- **Duração:** 24,9 s. Grade de 128 batidas por minuto: 1 batida = 0,47 s; 1 compasso = 1,875 s. Todo corte cai em início de compasso.
- **Tela:** 1080x1920. O app ocupa a tela inteira como se fosse o próprio celular, com barra de status "23:47", bateria e sinal no topo e a barra de início embaixo. Sem moldura de celular ou computador.
- **Som:** sem narração. O vídeo sai mudo para entrar um áudio em alta no Instagram; escolher algo eletrônico ou trap entre 125 e 130 BPM.
- **Paleta única:** fundo grafite `#0E0F12`, cartões `#17191E`, linhas `#262A31`, texto `#F3F1EC`, texto secundário `#8C929C`, destaque cobre `#E8A54B`. Nenhuma outra cor no vídeo inteiro.
- **Fontes:** Inter na interface (cara de app de verdade); Poppins 600 só nos textos sobrepostos.
- **Texto sobreposto:** só 4 frases, todas com até 5 palavras. Todo o resto é texto da própria interface.
- **Palavra do CTA:** AGENTE.

## Cenas

| # | Tempo | Tela (o que a interface mostra) | Movimento (o app funcionando) | Texto sobreposto |
|---|---|---|---|---|
| 1 | 0,00 a 1,88 | **Agenda de amanhã.** Topo: "Barbearia Lâmina", "Dom, 14 dez". Cartão: "Horários ocupados 11 de 18" e "Previsto R$ 1.085,00". Grade de 09:00 a 19:30 com nomes e serviços: "09:00 Bruno A. · Corte · Rafa", "09:30 livre", "10:15 livre", "11:00 Diego S. · Barba · Téo", "11:45 Marcos P. · Corte + barba · Rafa"... | Os horários entram em cascata de cima para baixo (2 quadros entre cada um). Os números de "ocupados" e "previsto" contam subindo. É o gancho: a tela cheia de dados já no primeiro quadro. | nenhum |
| 2 | 1,88 a 3,75 | **Notificação** desce do topo: "Corte Certo · agora", "Lucas Martins: fala, tem horário amanhã de manhã?". | Banner entra com mola e blur. Toque (círculo de toque discreto) e a tela do chat desliza da direita para a esquerda, com rastro. | "Sábado, 23:47." |
| 3 | 3,75 a 7,50 | **Chat com o cliente.** Cabeçalho: "Lucas Martins · cliente desde mar/24". Mensagem dele às 23:47. "digitando..." do agente. Resposta às 23:47: "Fala, Lucas! Amanhã tenho 09:30 e 10:15 com o Rafa. Corte + barba sai R$ 70,00. Qual fica melhor?". Lucas: "10:15 fechado". O agente manda o cartão de confirmação: "Corte + barba · Dom 14/12 · 10:15 · Rafa · R$ 70,00" com o selo "Confirmado ✓". | Os três pontinhos viram a bolha da resposta (morph), o texto aparece digitado rápido, as bolhas entram com mola e a conversa sobe sozinha como num chat de verdade. O cartão nasce e o selo pula. | nenhum |
| 4 | 7,50 a 9,38 | **De volta à agenda.** O horário "10:15 livre" vira "10:15 Lucas M. · Corte + barba · Rafa", em cobre. "Horários ocupados" passa de 11 para 12 de 18; "Previsto" passa de R$ 1.085,00 para R$ 1.155,00. | O cartão de confirmação encolhe e voa até o espaço das 10:15 (morph de cartão para linha da agenda). A linha acende e os dois contadores giram. | nenhum |
| 5 | 9,38 a 13,13 | **Automações.** Lista com chaves: "Lembrete 2 h antes", "Pedir confirmação de presença", "Pedir avaliação depois do corte", "Avisar se abrir horário". Embaixo, a prévia da mensagem automática: "Lucas, seu horário é hoje às 10:15 com o Rafa. Responda 1 para confirmar." e a resposta "1", seguida de "Presença confirmada ✓". | As chaves ligam em cascata, cada uma na batida, deslizando com mola e ficando cobre. A prévia entra de baixo; a resposta "1" chega e o selo de confirmado pula. | nenhum |
| 6 | 13,13 a 16,88 | **Relatório da semana (8 a 14 dez).** Cartões: "Atendimentos 96", "Mensagens respondidas 312", "Resposta média 6 s", "Faltas 3 (semana anterior: 9)". Gráfico de barras de seg a dom, com o sábado em destaque. | Barras sobem em cascata com mola; os 4 números contam juntos; a barra de sábado acende em cobre e a linha da média se desenha. A câmera dá um zoom rápido com rastro até o gráfico. | nenhum |
| 7 | 16,88 a 18,75 | O relatório fica desfocado e escuro atrás. | A frase entra com blur e foco; a segunda substitui a primeira na batida. | "O app não existe." e depois "O vídeo sim." |
| 8 | 18,75 a 19,69 | Mesmo fundo. | Entrada com blur e mola. | "Feito 100% com o Claude" |
| 9 | 19,69 a 24,94 | **Fechamento escuro** (`J.criaFechamento` com `escuro:true`): "Me siga" digitado em cobre, card do @kayke.hs com "Seguir", cursor clica e vira "Seguindo"; saída com blur; "Comente" digitado; o ponto cobre vira a pílula "AGENTE"; "que eu te mando no seu direct". | Como no fechamento padrão, com 5,2 s. | (texto do fechamento) |

## Efeitos da biblioteca usados
`J.cascata`/`J.entra` (agenda, chaves, barras), `J.contador` (ocupados, previsto, relatório), `J.comRastro` (troca de telas e zoom), `J.digitando` + `J.morfo` (três pontinhos que viram bolha), `J.digita` (mensagens e fechamento), `J.check` (selos de confirmado), `J.morfo` (cartão que vira linha da agenda), `J.barras` + `J.linha` (gráfico), `J.fechamento`.

## Conferência
- [x] Gancho nos 3 primeiros segundos: agenda cheia com números contando desde o 1º quadro.
- [x] Números grandes e realistas: R$ 1.155,00, 12 de 18, 312 mensagens, 6 s, 23:47.
- [x] Crédito "Feito 100% com o Claude" na cena 8, e o aviso "O app não existe. O vídeo sim."
- [x] Fechamento com Seguir virando Seguindo e o CTA com AGENTE.
- [x] Ninguém aparece. Sem narração. Uma paleta só. Texto sobreposto com no máximo 5 palavras.
- [x] Sem marca real: chat genérico (não é o WhatsApp), barbearia e app inventados.

## Legenda

Sábado, 23:47. A barbearia já fechou e o cliente manda mensagem perguntando se tem horário amanhã.

Nesse vídeo o agente de IA responde na hora, mostra os horários livres, fecha o corte e já coloca na agenda. Depois manda o lembrete e confirma a presença sozinho.

O app não existe, mas o vídeo sim. Feito 100% com o Claude, sem After Effects.

Comenta AGENTE que eu te mando no direct como fazer um motion desses.

Se você quer ver mais motion de app feito com IA, fica de olho no perfil que os próximos já estão no forno.

#motiondesign #claude #inteligenciaartificial #agentedeia #barbearia #designdeapp
