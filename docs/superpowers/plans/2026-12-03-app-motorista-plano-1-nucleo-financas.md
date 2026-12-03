# App do Motorista — Plano 1: Núcleo de cálculo + Finanças + Modo manual

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Um app Android instalável que avalia ofertas digitadas no modo manual (semáforo, lucro líquido) e faz a gestão financeira de trabalho e pessoal, com painel "quanto falta rodar", tudo salvo no aparelho.

**Architecture:** Módulo `:core` em Kotlin puro (JVM), sem Android, com todos os cálculos e regras — será reaproveitado pela leitura automática (Plano 2) e por um futuro iOS. Módulo `:app` (Android, Compose) com Room para dados, DataStore para configurações e injeção manual via `AppContainer`. Dinheiro sempre em `Long` centavos.

**Tech Stack:** Kotlin 2.0.21, Gradle 8.14 (wrapper), AGP 8.7.3, compileSdk/targetSdk 35, minSdk 26, Jetpack Compose (BOM 2024.12.01), Room 2.6.1 + KSP, DataStore Preferences 1.1.1, WorkManager 2.10.0, JUnit 4 + kotlin-test, Robolectric 4.14.1, Turbine 1.2.0.

**Spec:** `docs/superpowers/specs/2026-12-03-app-motorista-corrida-financas-design.md`

### Sequência de planos (o spec é grande demais para um plano só)
1. **Este plano** — núcleo, finanças, modo manual, painel, dados locais.
2. Plano 2 — leitura automática por acessibilidade + balão (overlay), regras por plataforma (Uber, 99, inDrive, Uber Eats, iFood, 99Food), detecção de aceite, divulgação exigida pelo Google Play.
3. Plano 3 — login Google, backup Firestore, assinatura Play (R$ 9,90, 7 dias via Play) com verificação em Cloud Function, bloqueio após cancelamento, publicação.

### Onde fica o código
Repositório novo e privado só para o app (nome provisório `motorista-app`), a ser criado com autorização do dono. Todos os caminhos abaixo são relativos à raiz desse repositório. Este plano e o spec ficam em `Skill-Motion-Kaykehs/docs/superpowers/`.

### Pré-requisito de ambiente
O módulo `:core` compila e testa com só JDK 17 + Gradle. O módulo `:app` precisa do Android SDK (platform 35, build-tools 35.0.0), baixado de `dl.google.com` — hoje bloqueado na rede do ambiente de nuvem. Liberar esse host antes da Task 6, ou rodar as tasks 6+ numa máquina com Android Studio.

## Global Constraints

- Dinheiro: `Long` em centavos em todo o código; arredondamento `HALF_UP` para o centavo mais próximo.
- Textos da interface em português do Brasil; números no formato pt-BR (`R$ 2,35`, `8,2 km`); entrada aceita vírgula ou ponto decimal.
- minSdk 26, targetSdk 35.
- Sem recusa/aceite automático em nenhum lugar do código.
- Nada é apagado automaticamente; não existe exclusão em massa.
- Pacote base: `br.app.motorista` (provisório até o nome do app ser definido).
- Plataformas: Uber, 99, inDrive (corrida); Uber Eats, iFood, 99Food (entrega); `OUTRA` para manual.
- Veículos: carro, moto, bicicleta, cada um com custo por km próprio.
- Turno termina após **30 min** sem eventos (ajustável).
- Custo real por km só substitui a estimativa quando houver **≥ 100 km** registrados nos últimos 30 dias *(valor escolhido no plano)*.
- Média de R$/hora líquido do painel usa os **últimos 14 dias** *(valor escolhido no plano)*.

## Review Focus

1. **Entrada com vírgula e campos vazios no modo manual** (`"8,2"`, `""`, `"0"`): o botão Avaliar fica desabilitado e nada quebra; `8,2` vale 8.2. → teste na Task 1 e Task 8.
2. **Turno que cruza a meia-noite**: horas contam no dia em que o turno começou, sem gerar turno negativo. → teste na Task 3.
3. **Motorista novo sem histórico** (0 km, 0 horas): custo por km cai na estimativa do onboarding; painel mostra "—" em horas necessárias, sem divisão por zero. → testes nas Tasks 2 e 5.
4. **Conta com vencimento dia 31 em mês curto**: vence no último dia do mês (28/29/30). → teste na Task 4.
5. **Bicicleta sem consumo de combustível**: custo por km = só custos fixos, sem divisão por zero. → teste na Task 2.

---

### Task 1: Projeto Gradle + módulo `:core` com modelos e avaliação da oferta

**Files:**
- Create: `settings.gradle.kts`, `build.gradle.kts`, `gradle/libs.versions.toml`, `gradle/wrapper/*` (via `gradle wrapper --gradle-version 8.14.3`), `.gitignore`
- Create: `core/build.gradle.kts` (plugin `org.jetbrains.kotlin.jvm`, jvmToolchain 17)
- Create: `core/src/main/kotlin/br/app/motorista/core/Modelos.kt`
- Create: `core/src/main/kotlin/br/app/motorista/core/AvaliacaoOferta.kt`
- Create: `core/src/main/kotlin/br/app/motorista/core/Numeros.kt`
- Test: `core/src/test/kotlin/br/app/motorista/core/AvaliacaoOfertaTest.kt`, `NumerosTest.kt`

**Interfaces:**
- Produces:
  ```kotlin
  enum class Plataforma { UBER, NOVENTA_E_NOVE, INDRIVE, UBER_EATS, IFOOD, NOVENTA_E_NOVE_FOOD, OUTRA }
  enum class TipoOferta { CORRIDA, ENTREGA }
  enum class Semaforo { VERDE, AMARELO, VERMELHO }
  data class Oferta(val plataforma: Plataforma, val tipo: TipoOferta, val valorCentavos: Long,
                    val kmAteColeta: Double, val kmTrajeto: Double, val minutosTotais: Int, val paradas: Int = 1)
  // kmTrajeto em entregas = soma de todas as paradas; quem monta a Oferta soma.
  data class Metas(val minCentavosPorKm: Long, val minCentavosPorHora: Long)
  data class Avaliacao(val centavosPorKm: Long, val centavosPorHora: Long, val centavosPorMinuto: Long,
                       val lucroLiquidoCentavos: Long, val semaforo: Semaforo)
  fun avaliarOferta(oferta: Oferta, custoPorKmCentavos: Long, metas: Metas): Avaliacao
  fun precoMinimoVerde(kmTotal: Double, minutosTotais: Int, custoPorKmCentavos: Long, metas: Metas): Long
  fun parseReais(texto: String): Long?     // "12,50" -> 1250; "R$ 1.234,5" -> 123450; "" / "abc" -> null
  fun parseDecimal(texto: String): Double? // "8,2" -> 8.2; "8.2" -> 8.2; "" -> null
  fun formatarReais(centavos: Long): String // 235 -> "R$ 2,35"; -1420 -> "-R$ 14,20"
  ```

Regras de `avaliarOferta` (do spec 7.1):
- `kmTotal = kmAteColeta + kmTrajeto`; `require(kmTotal > 0 && minutosTotais > 0)`.
- R$/km, R$/h e R$/min usam o valor bruto sobre `kmTotal` e `minutosTotais`.
- `lucroLiquido = valor − round(kmTotal × custoPorKm)`.
- VERDE: R$/km ≥ meta **e** R$/h ≥ meta. AMARELO: não é verde e lucro líquido > 0. VERMELHO: lucro ≤ 0.
- `precoMinimoVerde` = menor valor em centavos que bate as duas metas **e** dá lucro > 0 = `max(ceil(kmTotal×minPorKm), ceil(minutos/60×minPorHora), floor(kmTotal×custo)+1)`.

- [ ] **Step 1: Montar o projeto** com `settings.gradle.kts` incluindo só `:core` por enquanto e o version catalog com as versões do Tech Stack. Rodar `./gradlew :core:build` → `BUILD SUCCESSFUL`.
- [ ] **Step 2: Escrever os testes**

```kotlin
private val metas = Metas(minCentavosPorKm = 200, minCentavosPorHora = 3000)
private fun oferta(valor: Long, coleta: Double, trajeto: Double, min: Int) =
    Oferta(Plataforma.UBER, TipoOferta.CORRIDA, valor, coleta, trajeto, min)

@Test fun `corrida boa fica verde`() {
    val a = avaliarOferta(oferta(2000, 1.2, 7.0, 18), custoPorKmCentavos = 70, metas)
    assertEquals(244, a.centavosPorKm)       // 2000 / 8.2
    assertEquals(6667, a.centavosPorHora)    // 2000 / 18 * 60
    assertEquals(111, a.centavosPorMinuto)
    assertEquals(1426, a.lucroLiquidoCentavos) // 2000 - round(8.2*70=574)
    assertEquals(Semaforo.VERDE, a.semaforo)
}
@Test fun `abaixo da meta com lucro fica amarelo`() =
    assertEquals(Semaforo.AMARELO, avaliarOferta(oferta(1000, 1.0, 7.0, 18), 70, metas).semaforo)
@Test fun `prejuizo fica vermelho`() =
    assertEquals(Semaforo.VERMELHO, avaliarOferta(oferta(500, 2.0, 8.0, 20), 70, metas).semaforo)
@Test fun `lucro exatamente zero e vermelho`() =
    assertEquals(Semaforo.VERMELHO, avaliarOferta(oferta(700, 0.0, 10.0, 20), 70, metas).semaforo)
@Test fun `km zero e rejeitado`() { assertFailsWith<IllegalArgumentException> { avaliarOferta(oferta(1000, 0.0, 0.0, 10), 70, metas) } }
@Test fun `preco minimo verde inDrive`() =
    assertEquals(1640, precoMinimoVerde(kmTotal = 8.2, minutosTotais = 18, custoPorKmCentavos = 70, metas = metas)) // max(1640, 900, 575)
```
`NumerosTest`: `parseReais("12,50") == 1250L`, `parseReais("R$ 1.234,5") == 123450L`, `parseReais("") == null`, `parseReais("abc") == null`, `parseDecimal("8,2") == 8.2`, `parseDecimal("8.2") == 8.2`, `parseDecimal("") == null`, `formatarReais(235) == "R$ 2,35"`, `formatarReais(-1420) == "-R$ 14,20"`, `formatarReais(123450) == "R$ 1.234,50"`.

- [ ] **Step 3: Rodar** `./gradlew :core:test` → FAIL (símbolos não definidos).
- [ ] **Step 4: Implementar** os três arquivos com as assinaturas acima. Arredondamento via `BigDecimal.setScale(0, RoundingMode.HALF_UP)`.
- [ ] **Step 5: Rodar** `./gradlew :core:test` → PASS.
- [ ] **Step 6: Commit** `feat(core): modelos, avaliação da oferta e números pt-BR`

---

### Task 2: Custo por km (por veículo)

**Files:**
- Create: `core/src/main/kotlin/br/app/motorista/core/CustoPorKm.kt`
- Test: `core/src/test/kotlin/br/app/motorista/core/CustoPorKmTest.kt`

**Interfaces:**
- Produces:
  ```kotlin
  enum class TipoVeiculo { CARRO, MOTO, BICICLETA }
  data class PerfilVeiculo(val id: Long, val tipo: TipoVeiculo, val nome: String,
      val consumoKmPorLitro: Double?,          // null para bicicleta
      val precoCombustivelCentavos: Long,      // por litro; 0 para bicicleta
      val custosFixosMensaisCentavos: Long,    // seguro, aluguel/parcela, manutenção média
      val kmMensaisEstimados: Int)
  fun custoPorKmEstimado(perfil: PerfilVeiculo): Long
  fun custoPorKmReal(gastosVeiculoCentavos: Long, kmRodados: Double): Long?   // null se kmRodados < 100.0
  fun custoPorKmVigente(perfil: PerfilVeiculo, gastosVeiculo30dCentavos: Long, km30d: Double): Long
  ```
- `custoPorKmEstimado = round(preco/consumo) + round(fixos/kmMensais)`; parcela de combustível = 0 quando `consumoKmPorLitro` é null; `require(kmMensaisEstimados > 0)`.

- [ ] **Step 1: Testes**
  - carro: consumo 10, preço 600, fixos 150000, km 3000 → `60 + 50 = 110`.
  - bicicleta: consumo null, preço 0, fixos 3000, km 600 → `5`.
  - `custoPorKmReal(9900, 99.9) == null`; `custoPorKmReal(12000, 100.0) == 120`.
  - `custoPorKmVigente` usa o real quando existe, senão o estimado (motorista novo: `km30d = 0.0` → estimado).
- [ ] **Step 2:** `./gradlew :core:test --tests '*CustoPorKmTest'` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Mesmo comando → PASS.
- [ ] **Step 5: Commit** `feat(core): custo por km estimado e real por veículo`

---

### Task 3: Turnos, horas e km rodados

**Files:**
- Create: `core/src/main/kotlin/br/app/motorista/core/Jornada.kt`
- Test: `core/src/test/kotlin/br/app/motorista/core/JornadaTest.kt`

**Interfaces:**
- Produces:
  ```kotlin
  data class Turno(val inicio: LocalDateTime, val fim: LocalDateTime) { val horas: Double; val dia: LocalDate /* = inicio.toLocalDate() */ }
  fun agruparTurnos(eventos: List<LocalDateTime>, pausaMaxima: Duration = Duration.ofMinutes(30)): List<Turno>
  data class LeituraHodometro(val data: LocalDate, val km: Int, val veiculoId: Long)
  fun kmRodados(kmOfertasAceitas: Double, leituras: List<LeituraHodometro>, kmPessoais: Double): Double
  ```
- `agruparTurnos`: ordena, quebra quando o intervalo entre eventos > `pausaMaxima`; turno com um evento só tem 0 h.
- `kmRodados`: com ≥ 2 leituras no período → `(maior − menor) − kmPessoais` (mínimo 0); senão → `kmOfertasAceitas`.

- [ ] **Step 1: Testes**: eventos 08:00, 08:20, 08:45, 10:00, 10:10 → 2 turnos (0,75 h e ~0,17 h); eventos 23:40, 00:05, 00:30 (cruzando a meia-noite) → 1 turno, `dia` = dia do início, `horas` ≈ 0.83; lista vazia → vazia; hodômetro 10000 e 10500 com 40 km pessoais → 460.0; uma leitura só → usa km das ofertas.
- [ ] **Step 2:** rodar → FAIL. **Step 3:** implementar. **Step 4:** rodar → PASS.
- [ ] **Step 5: Commit** `feat(core): turnos, horas e km rodados`

---

### Task 4: Lançamentos, contas e resumos

**Files:**
- Create: `core/src/main/kotlin/br/app/motorista/core/Financas.kt`
- Test: `core/src/test/kotlin/br/app/motorista/core/FinancasTest.kt`

**Interfaces:**
- Produces:
  ```kotlin
  enum class Natureza { GANHO, GASTO }
  enum class Escopo { TRABALHO, PESSOAL }
  enum class Origem { MANUAL, OFERTA }
  data class Lancamento(val id: Long, val data: LocalDate, val valorCentavos: Long, val natureza: Natureza,
      val escopo: Escopo, val categoria: String, val plataforma: Plataforma?, val veiculoId: Long?,
      val km: Double?, val origem: Origem, val descricao: String = "")
  data class ContaFixa(val id: Long, val nome: String, val valorCentavos: Long, val diaVencimento: Int /*1..31*/, val ativa: Boolean)
  data class Resumo(val brutoPorPlataforma: Map<Plataforma, Long>, val ganhosTrabalho: Long,
      val gastosTrabalho: Long, val liquidoTrabalho: Long, val gastosPessoais: Long, val ganhosPessoais: Long, val saldo: Long)
  fun resumir(lancamentos: List<Lancamento>, de: LocalDate, ate: LocalDate): Resumo   // intervalo fechado
  fun proximoVencimento(diaVencimento: Int, hoje: LocalDate): LocalDate
  fun contasAVencer(contas: List<ContaFixa>, hoje: LocalDate, dias: Int = 3): List<Pair<ContaFixa, LocalDate>>
  val CATEGORIAS_TRABALHO: List<String>  // "Combustível","Manutenção","Seguro","Aluguel/Parcela","Lavagem","Outros"
  val CATEGORIAS_PESSOAIS: List<String>  // "Moradia","Contas da casa","Mercado","Cartão","Transporte","Saúde","Lazer","Outros"
  ```
- `saldo = ganhosTrabalho + ganhosPessoais − gastosTrabalho − gastosPessoais`. Ganho sem plataforma entra em `ganhosTrabalho` mas não em `brutoPorPlataforma`.
- `proximoVencimento`: no mês corrente se ainda não passou (hoje conta), senão no seguinte; dia maior que o mês → último dia do mês.

- [ ] **Step 1: Testes**: resumo com ganhos Uber 10000 + iFood 5000, gasto trabalho 3000, gasto pessoal 2000, lançamento fora do intervalo ignorado → `liquidoTrabalho = 12000`, `saldo = 10000`; `proximoVencimento(31, 2027-02-10) == 2027-02-28`; `proximoVencimento(31, 2028-02-10) == 2028-02-29`; `proximoVencimento(5, 2026-12-05) == 2026-12-05`; `proximoVencimento(5, 2026-12-06) == 2027-01-05`; `contasAVencer` ignora conta inativa e conta que vence em 4 dias.
- [ ] **Step 2:** rodar → FAIL. **Step 3:** implementar. **Step 4:** rodar → PASS.
- [ ] **Step 5: Commit** `feat(core): lançamentos, contas fixas e resumo`

---

### Task 5: Painel "quanto falta rodar"

**Files:**
- Create: `core/src/main/kotlin/br/app/motorista/core/Painel.kt`
- Test: `core/src/test/kotlin/br/app/motorista/core/PainelTest.kt`

**Interfaces:**
- Consumes: `Lancamento`, `resumir`, `Turno`, `ContaFixa`, `contasAVencer`.
- Produces:
  ```kotlin
  data class MetaMensal(val valorCentavos: Long)
  data class Painel(val liquidoHojeCentavos: Long, val brutoHojeCentavos: Long, val gastosHojeCentavos: Long,
      val horasHoje: Double, val kmHoje: Double, val metaDoDiaCentavos: Long, val faltaNoMesCentavos: Long,
      val horasNecessarias: Double?, val contasAVencer: List<Pair<ContaFixa, LocalDate>>)
  fun mediaPorHoraLiquida(liquidoCentavos: Long, horas: Double): Long?   // null se horas <= 0
  fun montarPainel(hoje: LocalDate, meta: MetaMensal, lancamentos: List<Lancamento>, turnos: List<Turno>,
                   contas: List<ContaFixa>): Painel
  ```
- Resumo do dia (spec 7.2): `horasHoje` = soma de `Turno.horas` com `dia == hoje`; `kmHoje` = soma de `km` dos ganhos de trabalho de hoje; bruto/gastos/líquido de trabalho de hoje.
- `faltaNoMes = max(0, meta − liquidoTrabalho do mês até hoje)`.
- `metaDoDia = ceil(faltaNoMes do início de hoje / dias restantes no mês incluindo hoje)`.
- `horasNecessarias = faltaNoMes / mediaPorHoraLiquida(últimos 14 dias)`, `null` se não houver média.

- [ ] **Step 1: Testes**: motorista novo (sem lançamentos e turnos) → `horasNecessarias == null`, `faltaNoMes == meta`; meta 500000, líquido do mês 358000, média 14 dias 4200/h → `faltaNoMes = 142000`, `horasNecessarias ≈ 33.8`; meta já batida → `faltaNoMes = 0`, `horasNecessarias = 0.0`; em 2026-12-31 com 30000 faltando no início do dia → `metaDoDia = 30000`.
- [ ] **Step 2:** rodar → FAIL. **Step 3:** implementar. **Step 4:** rodar → PASS.
- [ ] **Step 5: Commit** `feat(core): painel de metas e horas necessárias`

---

### Task 6: Módulo `:app`, banco local e configurações

> Requer Android SDK (ver Pré-requisito de ambiente).

**Files:**
- Modify: `settings.gradle.kts` (incluir `:app`), `gradle/libs.versions.toml`
- Create: `app/build.gradle.kts` (Android app, Compose, KSP, Room schema em `app/schemas`), `app/src/main/AndroidManifest.xml`, `app/src/main/kotlin/br/app/motorista/MotoristaApp.kt`, `AppContainer.kt`
- Create: `app/src/main/kotlin/br/app/motorista/dados/` → `Banco.kt`, `Entidades.kt`, `Daos.kt`, `Conversores.kt`, `Repositorio.kt`, `Configuracoes.kt`
- Test: `app/src/test/kotlin/br/app/motorista/dados/RepositorioTest.kt` (Robolectric + Room in-memory), `ConfiguracoesTest.kt`

**Interfaces:**
- Consumes: modelos do `:core` (Tasks 1–5).
- Produces:
  ```kotlin
  class Repositorio(banco: Banco) {
      fun lancamentos(de: LocalDate, ate: LocalDate): Flow<List<Lancamento>>
      suspend fun salvar(l: Lancamento): Long            // id 0 = novo
      suspend fun excluir(id: Long)                      // um por vez, com confirmação na UI
      fun contas(): Flow<List<ContaFixa>>; suspend fun salvar(c: ContaFixa): Long
      fun veiculos(): Flow<List<PerfilVeiculo>>; suspend fun salvar(v: PerfilVeiculo): Long
      fun leituras(veiculoId: Long, de: LocalDate, ate: LocalDate): Flow<List<LeituraHodometro>>; suspend fun salvar(l: LeituraHodometro)
      suspend fun registrarEvento(momento: LocalDateTime)  // alimenta agruparTurnos
      fun eventos(de: LocalDateTime, ate: LocalDateTime): Flow<List<LocalDateTime>>
  }
  class Configuracoes(dataStore: DataStore<Preferences>) {
      val metas: Flow<Metas>; val metaMensal: Flow<MetaMensal>; val veiculoAtivoId: Flow<Long?>; val onboardingConcluido: Flow<Boolean>
      suspend fun salvarMetas(m: Metas); suspend fun salvarMetaMensal(m: MetaMensal); suspend fun definirVeiculoAtivo(id: Long); suspend fun concluirOnboarding()
  }
  class AppContainer(context: Context) { val repositorio: Repositorio; val configuracoes: Configuracoes }
  ```
- Room `exportSchema = true`, versão 1. Entidades espelham os modelos do core; enums gravados como `String` (nome).

- [ ] **Step 1: Testes**: salvar e ler lançamento no intervalo; lançamento fora do intervalo não volta; `excluir` remove só o id informado; conta fixa ida e volta; `Configuracoes` devolve padrão `Metas(200, 3000)`, `MetaMensal(0)` e `onboardingConcluido = false` quando vazio.
- [ ] **Step 2:** `./gradlew :app:testDebugUnitTest` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Mesmo comando → PASS; `./gradlew :app:assembleDebug` → `BUILD SUCCESSFUL`.
- [ ] **Step 5: Commit** `feat(app): módulo Android, Room e configurações`

---

### Task 7: Onboarding (veículo, metas, meta do mês)

**Files:**
- Create: `app/src/main/kotlin/br/app/motorista/ui/onboarding/OnboardingViewModel.kt`, `OnboardingTela.kt`
- Create: `app/src/main/kotlin/br/app/motorista/ui/Navegacao.kt`, `MainActivity.kt`, `ui/tema/Tema.kt`
- Test: `app/src/test/kotlin/br/app/motorista/ui/onboarding/OnboardingViewModelTest.kt`

**Interfaces:**
- Consumes: `Repositorio`, `Configuracoes`, `parseReais`, `parseDecimal`, `custoPorKmEstimado`.
- Produces: `OnboardingViewModel(repositorio, configuracoes)` com `estado: StateFlow<EstadoOnboarding>` (campos de texto do formulário + `custoEstimadoCentavos: Long?` + `podeConcluir: Boolean`) e `fun concluir()`. Rotas de navegação: `"onboarding"`, `"painel"`, `"calculadora"`, `"lancamentos"`, `"contas"`, `"veiculos"`.
- Telas: 1) tipo de veículo; 2) consumo km/l (oculto para bicicleta), preço do combustível, custos fixos do mês, km rodados por mês; mostra o custo por km estimado ao vivo; 3) metas R$/km e R$/hora mínimos; 4) meta de ganho líquido do mês. `MainActivity` abre `"onboarding"` se `onboardingConcluido == false`, senão `"painel"`.

- [ ] **Step 1: Testes**: bicicleta não exige consumo e `podeConcluir` vira true com fixos e km preenchidos; carro com consumo vazio → `podeConcluir = false`; `"8,5"` aceito como consumo; `concluir()` grava veículo, define veículo ativo, salva metas e marca onboarding concluído.
- [ ] **Step 2:** rodar → FAIL. **Step 3:** implementar. **Step 4:** rodar → PASS.
- [ ] **Step 5: Commit** `feat(app): onboarding com veículo e metas`

---

### Task 8: Calculadora manual (3 campos)

**Files:**
- Create: `app/src/main/kotlin/br/app/motorista/ui/calculadora/CalculadoraViewModel.kt`, `CalculadoraTela.kt`
- Test: `app/src/test/kotlin/br/app/motorista/ui/calculadora/CalculadoraViewModelTest.kt`

**Interfaces:**
- Consumes: `avaliarOferta`, `precoMinimoVerde`, `custoPorKmVigente`, `Repositorio`, `Configuracoes`.
- Produces: `CalculadoraViewModel` com `estado: StateFlow<EstadoCalculadora>` (`valor`, `km`, `minutos` como texto, `plataforma`, `avaliacao: Avaliacao?`, `precoMinimoVerde: Long?`) e `fun aceitei()`.
- Campos: valor (R$), km total, minutos. Seletor de plataforma (padrão `OUTRA`). A avaliação aparece assim que os três campos são válidos (> 0), sem botão. Mostra semáforo em cor + texto (acessível a daltônicos), R$/km, R$/h, lucro líquido e "Mínimo para verde: R$ X".
- `aceitei()`: grava `Lancamento(GANHO, TRABALHO, categoria = "Corrida", plataforma, km, origem = OFERTA)` com o valor digitado, registra evento de jornada e limpa os campos.

- [ ] **Step 1: Testes**: `"20,00"`, `"8,2"`, `"18"` com custo vigente 70 e metas padrão → `avaliacao.semaforo == VERDE` e `precoMinimoVerde == 1640`; campo vazio ou `"0"` → `avaliacao == null`; `aceitei()` grava um lançamento de 2000 com `km = 8.2` e registra um evento.
- [ ] **Step 2:** rodar → FAIL. **Step 3:** implementar. **Step 4:** rodar → PASS.
- [ ] **Step 5: Commit** `feat(app): calculadora manual com semáforo`

---

### Task 9: Lançamentos, veículos e hodômetro

**Files:**
- Create: `app/src/main/kotlin/br/app/motorista/ui/lancamentos/LancamentosViewModel.kt`, `LancamentosTela.kt`, `NovoLancamentoTela.kt`
- Create: `app/src/main/kotlin/br/app/motorista/ui/veiculos/VeiculosViewModel.kt`, `VeiculosTela.kt`
- Test: `.../lancamentos/LancamentosViewModelTest.kt`, `.../veiculos/VeiculosViewModelTest.kt`

**Interfaces:**
- Consumes: `Repositorio`, `resumir`, `CATEGORIAS_*`, `custoPorKmVigente`, `kmRodados`.
- Produces: `LancamentosViewModel` com `periodo: StateFlow<Periodo>` (`DIA`, `SEMANA`, `MES`), `lista`, `resumo: StateFlow<Resumo>`, `fun salvar(form: FormLancamento)`, `fun excluir(id: Long)`. `VeiculosViewModel` com lista de veículos + custo por km vigente de cada um, `fun registrarHodometro(veiculoId: Long, km: Int)`, `fun lancarKmPessoal(veiculoId: Long, km: Double)` (grava `Lancamento` de valor 0, categoria `"Uso pessoal"`, escopo PESSOAL).
- Formulário: ganho ou gasto → trabalho ou pessoal → categoria (lista muda com o escopo) → valor → data (padrão hoje) → plataforma (só ganho de trabalho) → veículo (só gasto de trabalho).
- Leitura de hodômetro menor que a anterior do mesmo veículo é recusada com mensagem.

- [ ] **Step 1: Testes**: salvar gasto de combustível aparece na lista e reduz `liquidoTrabalho`; trocar período de DIA para MES amplia a lista; hodômetro 9900 depois de 10000 é recusado; custo vigente muda de estimado para real após 100 km com gastos lançados.
- [ ] **Step 2:** rodar → FAIL. **Step 3:** implementar. **Step 4:** rodar → PASS.
- [ ] **Step 5: Commit** `feat(app): lançamentos, veículos e hodômetro`

---

### Task 10: Contas fixas com aviso de vencimento

**Files:**
- Create: `app/src/main/kotlin/br/app/motorista/ui/contas/ContasViewModel.kt`, `ContasTela.kt`
- Create: `app/src/main/kotlin/br/app/motorista/avisos/AvisoContasWorker.kt`, `Agendador.kt`
- Modify: `app/src/main/AndroidManifest.xml` (permissão `POST_NOTIFICATIONS`)
- Test: `.../contas/ContasViewModelTest.kt`, `app/src/test/kotlin/br/app/motorista/avisos/AvisoContasWorkerTest.kt` (WorkManager `TestListenableWorkerBuilder`)

**Interfaces:**
- Consumes: `Repositorio.contas()`, `contasAVencer`, `proximoVencimento`.
- Produces: `AvisoContasWorker` (diário, agendado em `MotoristaApp.onCreate` via `Agendador.agendarAvisoDiario(context)`, `ExistingPeriodicWorkPolicy.KEEP`) que publica uma notificação por conta vencendo em até 3 dias: `"Vence <hoje|amanhã|dd/MM>: <nome> R$ <valor>"`. `ContasViewModel` com CRUD e `fun marcarPaga(conta, data)` → grava `Lancamento(GASTO, PESSOAL, categoria = "Contas da casa", descricao = nome)`.
- Pedir `POST_NOTIFICATIONS` na primeira vez que uma conta é cadastrada (Android 13+).

- [ ] **Step 1: Testes**: dia de vencimento fora de 1..31 é recusado; `marcarPaga` cria o gasto pessoal; worker com uma conta vencendo amanhã gera texto `"Vence amanhã: Luz R$ 142,00"` (testar a função que monta o texto, `textoAviso(conta, data, hoje): String`).
- [ ] **Step 2:** rodar → FAIL. **Step 3:** implementar. **Step 4:** rodar → PASS.
- [ ] **Step 5: Commit** `feat(app): contas fixas e aviso de vencimento`

---

### Task 11: Painel inicial e navegação final

**Files:**
- Create: `app/src/main/kotlin/br/app/motorista/ui/painel/PainelViewModel.kt`, `PainelTela.kt`
- Modify: `app/src/main/kotlin/br/app/motorista/ui/Navegacao.kt` (barra inferior: Painel, Calculadora, Lançamentos, Contas; Veículos e metas em "Ajustes")
- Test: `.../painel/PainelViewModelTest.kt`

**Interfaces:**
- Consumes: `montarPainel`, `agruparTurnos`, `Repositorio`, `Configuracoes`.
- Produces: `PainelViewModel` com `painel: StateFlow<Painel>`.
- Tela (spec 7.2 e 7.4): cartão "Hoje" com horas, km, bruto, gastos e líquido; "Hoje: R$ X líquido de R$ Y da meta" com barra de progresso; "Mês: faltam R$ Z → ~N h de rodagem" (ou "—" sem histórico); lista "Vence em breve"; atalho grande para a Calculadora.

- [ ] **Step 1: Testes**: com dados semeados no repositório em memória, o `painel` emite `faltaNoMesCentavos` e `horasNecessarias` iguais aos calculados por `montarPainel`; sem dados → `horasNecessarias == null`.
- [ ] **Step 2:** rodar → FAIL. **Step 3:** implementar. **Step 4:** rodar → PASS.
- [ ] **Step 5: Verificação manual**: instalar com `./gradlew :app:installDebug` num aparelho/emulador, fazer o onboarding de um carro, avaliar uma corrida (R$ 20,00 / 8,2 km / 18 min → verde), tocar "Aceitei", conferir o ganho em Lançamentos e o painel atualizado.
- [ ] **Step 6: Commit** `feat(app): painel inicial e navegação`
