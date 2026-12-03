# App do Motorista — Calculadora de Corrida + Finanças Pessoais (design)

Data: 2026-12-03 · Status: para aprovação · Nome do app: a definir (nome provisório no código: `motorista`)

## 1. Intenção e o porquê

Motoristas e entregadores de aplicativo (Uber, 99, inDrive, Uber Eats, iFood, 99Food e outros) hoje usam e pagam vários apps separados para decidir se uma corrida vale a pena (GigU, Corrida Lucrativa, Coridex, Rota Pro) e, quando controlam o dinheiro, usam outro app ou planilha. A ideia é **um único app Android, vendido por assinatura**, que:

1. lê automaticamente a oferta de corrida na tela e diz, em menos de 1 segundo, se ela vale a pena (semáforo);
2. controla as finanças do trabalho **e** da vida pessoal do motorista;
3. liga as duas coisas: "quanto preciso rodar hoje para fechar o mês?".

O dono do produto quer **lançar e vender** (não é ferramenta só para uso próprio).

## 2. Objetivos

- Substituir os apps de cálculo de corrida que o motorista já paga.
- Leitura automática das ofertas no Android, com balão (overlay) por cima do app da plataforma. **Plataformas na v1:** corrida — Uber, 99, inDrive; entrega — Uber Eats, iFood, 99Food. Outras entram depois, de preferência só com novas regras de extração (sem nova versão do app).
- Lucro líquido real por corrida, usando o custo por km do próprio motorista.
- Finanças de trabalho + pessoais no mesmo app, alimentadas automaticamente pelas corridas.
- Assinatura de **R$ 9,90/mês com 7 dias grátis**, via Google Play (teste gerenciado pelo Play, com cartão no início).

## 3. Não-objetivos (fora da v1)

- iOS. (Caminho futuro anotado: ReplayKit/gravação de tela + OCR. A lógica de cálculo deve ficar isolada para ser reaproveitada.)
- Recusa ou aceite automático de corridas.
- Open Finance / conexão com banco, investimentos, imposto de renda.
- Gravação de áudio/vídeo, SOS, alerta de área de risco (existem no GigU; ficam para depois).
- Versão web.

## 4. Anti-objetivos (seria fracasso mesmo funcionando)

- O app tocar em qualquer coisa do Uber/99 além de **ler** a tela (clicar, aceitar, recusar). Isso é o que levou a Uber a processar a GigU e o que o Google Play barra.
- Balão lento (> 1 s) ou que tampe o botão de aceitar da plataforma.
- Motorista perder dados (lançamentos financeiros) ao trocar de celular ou se a assinatura vencer.
- Parte financeira exigir digitação constante: o que vem das corridas tem que entrar sozinho.

## 5. Restrições

- **Veículos:** carro, moto e bicicleta (entregadores). Cada perfil de veículo tem seu próprio custo por km. *(Chamada minha: entrega por moto/bike é muito comum nessas plataformas.)*
- **Android apenas.** Leitura via `AccessibilityService`; balão via `SYSTEM_ALERT_WINDOW` (overlay).
- **Política do Google Play para Acessibilidade:** exige declaração do uso, divulgação proeminente dentro do app antes de pedir a permissão, consentimento explícito e vídeo demonstrando o uso. O app precisa nascer cumprindo isso.
- As telas do Uber/99/inDrive mudam sem aviso: a extração precisa de regras atualizáveis (por plataforma e versão) e de testes com capturas reais.
- Bateria: o serviço só deve processar eventos dos pacotes das plataformas suportadas.
- Privacidade (LGPD): o texto lido da tela é processado no aparelho; só os dados da corrida (valor, km, tempo, plataforma, bairro de origem/destino) são guardados. Política de privacidade publicada.

## 6. Abordagens consideradas

| Abordagem | Troca | Decisão |
|---|---|---|
| **1. Android nativo com leitura automática + finanças** | Diferencial que faz o motorista pagar; mais trabalho; revisão de acessibilidade no Play; manutenção quando as plataformas mudam a tela | **Escolhida pelo dono** |
| 2. Calculadora manual multiplataforma (Android/iOS/web) + finanças | Rápida e sem risco, mas digitar durante os ~10 s da oferta não funciona; sem diferencial | Descartada |
| 3. Começar pela 2 e migrar para a 1 | Valida finanças cedo, mas refaz boa parte ao virar nativo | Descartada |

## 7. O que foi decidido

### 7.1 Leitura da oferta e semáforo
- **Corrida (Uber, 99, inDrive):** o app extrai **valor, distância até o passageiro, distância da corrida, tempo estimado, plataforma** e, quando disponível, nota do passageiro e bairros de origem/destino.
- **Entrega (Uber Eats, iFood, 99Food):** extrai **valor, distância até a coleta, distância da entrega (somando todas as paradas em entregas múltiplas), tempo estimado, plataforma** e número de pedidos/paradas.
- Avalia a oferta que está em foco na tela.
- **inDrive (contraproposta):** além de avaliar o preço oferecido pelo passageiro, mostra o **preço mínimo para dar verde**, como sugestão de contraproposta.
- **Modo manual rápido** (3 campos: valor, km, minutos) para quando a leitura falhar ou para plataformas ainda não suportadas. Também é o plano B se o Google Play recusar o uso de acessibilidade.
- Mostra um balão com: **R$/km, R$/hora, R$/minuto, lucro líquido** e **semáforo** verde/amarelo/vermelho.
- Distância/tempo considerados = buscar o passageiro + corrida (é assim que o custo real acontece).
- Lucro líquido = valor − (km totais × custo real por km).
- Semáforo baseado em metas do motorista (mínimo R$/km e mínimo R$/hora). Verde: bate as duas metas. Amarelo: abaixo da meta, mas com lucro líquido positivo. Vermelho: prejuízo. *(Regra exata do amarelo: chamada minha, ajustável.)*
- Toda oferta lida vira registro no histórico (aceita/recusada/desconhecida). Aceite é detectado lendo a tela seguinte (corrida/entrega em andamento) quando possível; o motorista confirma ou corrige o valor final com um toque.
- Sem recusa automática.

### 7.2 Finanças — trabalho
- Ganhos por dia/semana/mês, separados por plataforma; lançamento manual também (gorjetas, corridas particulares, bônus).
- Gastos do carro: combustível, manutenção, seguro, aluguel/parcela, lavagem, outros.
- **Km rodados** = km das corridas/entregas aceitas (busca + trajeto) + **leitura opcional do hodômetro** (sugerida 1×/semana) para capturar km vazio. Uso pessoal do veículo pode ser marcado e fica fora do custo do trabalho.
- **Horas trabalhadas** = do primeiro ao último evento de oferta de cada turno (turno termina após 30 min sem ofertas, ajustável).
- **Custo real por km** (por veículo) calculado a partir dos gastos e km rodados (com valor inicial configurado no onboarding: consumo km/l, preço do combustível, custos fixos mensais).
- Resumo do dia: horas online, km, bruto, gastos, líquido.

### 7.3 Finanças — vida pessoal
- Contas fixas com vencimento e aviso (notificação).
- Gastos do dia a dia por categoria.
- Metas mensais ("preciso de R$ X").

### 7.4 Painel que liga tudo
- Tela inicial: líquido de hoje vs. meta do dia, quanto falta no mês e **quantas horas de rodagem** isso representa (baseado no R$/hora líquido médio recente), contas a vencer.

### 7.5 Negócio
- Assinatura **R$ 9,90/mês**, **7 dias grátis**, via Google Play Billing, com o **teste gerenciado pelo Play** (cartão no início, cobrança automática no 8º dia). Decidido pelo dono.
- **Se a assinatura for cancelada ou não renovar** *(chamada minha)*: o balão/semáforo para; os dados financeiros continuam visíveis e exportáveis (nada é apagado), mas novos lançamentos ficam bloqueados.

## 8. Chamadas técnicas (minhas, ajustáveis)

- **Kotlin + Jetpack Compose**, arquitetura com módulo de domínio puro (cálculos e regras do semáforo) separado da leitura de tela, para reaproveitar no iOS no futuro.
- **Room** (banco local) como fonte principal; funciona offline.
- **Login com Google obrigatório** (amarra conta e assinatura) **+ backup automático na nuvem (Firebase Auth + Firestore)**: um aparelho ativo por vez, restauração completa ao trocar de celular, backup continua mesmo com assinatura vencida.
- **Verificação de assinatura no servidor** (Cloud Function validando o token do Google Play) para evitar app pirateado liberando a assinatura.
- Regras de extração por plataforma em formato configurável, atualizáveis remotamente (Remote Config), sem precisar publicar nova versão a cada mudança de tela.
- Testes: unitários no domínio; testes de extração com árvores de acessibilidade capturadas de ofertas reais.

## 9. Deixado para quem constrói

- Estrutura de pastas/módulos, bibliotecas de apoio, design visual detalhado.
- Formato do arquivo de regras de extração.
- Categorias padrão de gastos.
- Estratégia de cálculo da média de R$/hora (janela de dias).

## 10. Pendências conhecidas que dependem do dono

- Nome e marca do app.
- Conta de desenvolvedor no Google Play e conta Firebase (em nome de quem).
- Acesso a um Android com Uber/99/inDrive de motorista ativos para capturar ofertas reais — sem isso a leitura não pode ser testada de verdade.
