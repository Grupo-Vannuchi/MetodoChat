import "server-only";
import { sql } from "./db";

// A CONFERÊNCIA DE PARTIDA — ela CONFERE, e nunca CRIA.
//
// Até 26/08 existia aqui ao lado um `ensureSchema()` que criava o que faltasse.
// Ele foi apagado, e este arquivo NÃO é ele com outro nome: a diferença inteira
// é essa palavra. Nenhuma linha deste arquivo emite DDL. Se o banco estiver
// atrás das migrações, ele RECUSA SERVIR, com uma mensagem que diz o que falta.
//
// -----------------------------------------------------------------------------
// POR QUE ELA PRECISA EXISTIR — o número que decidiu
//
// A pergunta foi medida, contra este mesmo Postgres, num schema descartável:
// **o que a aplicação faz se uma coluna não existir?**
//
//   COM `automations.ligacoes`: uma automação de três blocos enfileira TRÊS
//     mensagens, na ordem do grafo.
//   SEM a coluna: enfileira UMA. `ignorados = 0`. Nenhum erro, em lugar nenhum.
//
// A chave nem chega na linha — `select *` devolve o objeto sem ela, e
// `interpretar` (lib/steps.ts) lê `undefined` e decide diferente. É o mesmo
// formato do precedente da `003`, registrado no roteiro de implantação: a coluna
// faltando virava `undefined`, o webhook aceitava normalmente, ninguém recebia
// nada e nada acusava.
//
// Enquanto `ensureSchema` existia, esse caso não existia: a primeira requisição
// criava a coluna. Hoje o buraco é real, e ele tem um caminho novo e concreto —
// **um deploy de PREVIEW roda o código novo contra o banco que a migração não
// tocou** (a trava de produção pula em preview, de propósito). Sem esta
// conferência, alguém testaria a branch, veria "funcionando", e mergiaria.
//
// -----------------------------------------------------------------------------
// O QUE ELA OLHA, E O QUE ELA **NÃO** OLHA — escrito para não ser descoberto tarde
//
// Ela olha PRESENÇA de tabela e de coluna, e só. Não olha tipo, nulidade,
// padrão, regra de chave estrangeira, `check` nem chave primária.
//
// **Isso não é preguiça: é a divisão entre o que falha alto e o que falha
// calado**, e as duas metades foram medidas:
//
//   | o que está errado no banco | como aparece hoje |
//   |---|---|
//   | coluna ausente, lida por `select *` | **CALADO** — `undefined`, decisão diferente, zero erro |
//   | coluna ausente, nomeada num `select` | ALTO — `42703 column does not exist` |
//   | tabela ausente | ALTO — `42P01 relation does not exist` |
//   | `check` com a forma errada (ex.: `queue_kind_check` com 5 tipos) | ALTO — o `insert` é recusado |
//   | chave primária com a forma errada | ALTO — o `on conflict` estoura |
//
// A única linha CALADA da tabela é a primeira, e é exatamente a que esta
// conferência cobre. As outras já falham alto sozinhas, e duplicá-las aqui
// custaria mais consultas para comprar o que o banco já dá de graça.
//
// QUEM OLHA O RESTO é `scripts/migrar.mjs`, DEPOIS de aplicar: ele afere tipo,
// nulidade, padrão, regra de exclusão de chave estrangeira, `check` e chave
// primária, e sai 1 se qualquer um divergir — o que derruba o `next build` e o
// deploy junto. A conferência daqui é a segunda linha de defesa, para o banco
// que muda DEPOIS do build (ou para o preview, que não migra).
//
// -----------------------------------------------------------------------------
// A LISTA NÃO PODE ENVELHECER EM SILÊNCIO, E ISSO É ASSERÇÃO E NÃO PROMESSA
//
// `MARCA_DAGUA` é escrita à mão, e lista à mão envelhece — foi a crítica que
// `scripts/migrar.mjs` fez à própria lista dele, e ela vale aqui igual. A
// diferença é que aqui o envelhecimento é MECANICAMENTE PEGO:
// **toda migração da pasta tem de aparecer nesta estrutura, uma vez.** Ou ela
// criou tabela (e cai em `tabelas`), ou criou coluna (e cai em `colunas`), ou
// não é observável por presença — e aí precisa estar em `naoObservaveis`, COM O
// MOTIVO ESCRITO. `testes-integracao/esquema-de-partida.integracao.ts` lê a
// pasta e exige essa cobertura: acrescentar `006-*.sql` sem passar por aqui
// deixa aquele caso vermelho, nomeando o arquivo.
//
// A ALTERNATIVA ÓBVIA FOI TENTADA E MEDIDA, E ELA NÃO FUNCIONA: comparar um
// schema montado só com `000` contra outro montado com a pasta inteira, e exigir
// que a diferença fosse esta lista. A diferença é **VAZIA** — `000` é a
// transcrição da lista `DDL` inteira, que já continha `ligacoes` e
// `entrega_sem_portao`. Num banco NOVO as migrações posteriores não acrescentam
// nada; elas existem para o banco que já estava lá. A régua tinha de ser a
// PASTA, e não a diferença entre dois bancos novos.
const MARCA_DAGUA = {
  // As oito tabelas do esquema base (`migrations/000-esquema-base.sql`).
  tabelas: [
    "accounts",
    "automations",
    "config",
    "contacts",
    "events",
    "followups",
    "login_attempts",
    "queue",
  ],
  // As colunas que as migrações DEPOIS de `000` instalam. Num banco novo elas já
  // vêm da `000`, que é a transcrição da lista `DDL` inteira; num banco que já
  // existia — que é o caso de produção — são exatamente estas que podem faltar,
  // e são as duas que o motor lê por `select *`.
  colunas: [
    { tabela: "automations", coluna: "ligacoes", de: "001-ligacoes.sql" },
    { tabela: "automations", coluna: "entrega_sem_portao", de: "002-entrega-sem-portao.sql" },
    { tabela: "contacts", coluna: "categoria", de: "007-categoria-do-contato.sql" },
    { tabela: "contacts", coluna: "campos", de: "011-campos-do-contato.sql" },
    { tabela: "contacts", coluna: "campo_tentativas", de: "011-campos-do-contato.sql" },
  ],
  // AS MIGRAÇÕES QUE ESTA CONFERÊNCIA NÃO CONSEGUE VER, com o motivo. Elas não
  // criam tabela nem coluna: mudam a DEFINIÇÃO de uma restrição que já existe, e
  // presença não distingue a definição velha da nova. As três estão do lado ALTO
  // da tabela acima — o banco recusa a escrita errada sozinho —, e é por isso que
  // ficar cega para elas é aceitável. **Estar escrito aqui é o que impede que
  // isso seja descoberto tarde**, e é o que faz a próxima migração de definição
  // ter de passar por esta decisão.
  naoObservaveis: [
    {
      de: "003-fila-sobrevive-a-automacao.sql",
      porque: "muda a REGRA DE EXCLUSÃO de uma chave estrangeira que já existe",
    },
    {
      de: "004-fila-tipos-novos.sql",
      porque: "reescreve a definição de um `check` que já existe (5 tipos -> 9)",
    },
    {
      de: "005-contatos-chave-composta.sql",
      porque: "troca as colunas da CHAVE PRIMÁRIA, que já existe",
    },
    {
      de: "006-colunas-mortas.sql",
      // A PRIMEIRA QUE REMOVE, e a primeira cuja invisibilidade aqui é por
      // DIREÇÃO e não por forma: esta conferência pergunta "o que FALTA no
      // banco", e uma coluna a mais nunca falta. Um banco que não recebeu a
      // `006` continua com `flow_step_index` e `follow_attempts_dia`, e nada
      // no motor as lê desde 31/08 — sobra é peso, não defeito.
      //
      // O outro lado, que importa: coluna que devia ter sumido e não sumiu é
      // conferida por `REMOVIDAS_ESPERADAS` em `scripts/migrar.mjs`, DEPOIS de
      // aplicar, e lá ela sai 1 e derruba o build. As duas metades existem —
      // esta fica cega de propósito, e a outra é quem enxerga.
      porque:
        "REMOVE duas colunas; esta conferência pergunta o que FALTA, e coluna a mais nunca falta",
    },
    {
      de: "008-fila-tipo-lote.sql",
      porque: "reescreve a definição de um `check` que já existe (9 tipos -> 10)",
    },
    {
      de: "009-fila-estado-guardado.sql",
      // A GÊMEA DA `008`, na mesma tabela e na coluna vizinha: aquela alargou o
      // `check` de `kind`, esta alarga o de `status`. Fica cega aqui pelo mesmo
      // motivo, e é aceitável pelo mesmo motivo — está do lado ALTO da tabela
      // deste arquivo: um banco sem a `009` RECUSA o `update` que grava
      // `guardado`, e o item de lote falha em vez de virar dado inválido.
      porque: "reescreve a definição de um `check` que já existe (5 estados -> 6)",
    },
    {
      de: "010-fila-publicacao.sql",
      // A TERCEIRA DA MESMA FAMÍLIA, e ela entrou aqui porque o caso de
      // integração a cobrou: o plano da publicação mandava acrescentar a
      // conferência da `010` em `scripts/migrar.mjs` e não sabia desta segunda
      // lista. É exatamente o que "a lista não pode envelhecer em silêncio", lá
      // em cima, promete fazer — e desta vez funcionou.
      //
      // Aceitável pelo mesmo motivo das outras: está do lado ALTO da tabela
      // deste arquivo. Um banco sem a `010` RECUSA o `insert` do item de
      // publicação, e o post não sai em vez de sair errado — que, para o
      // primeiro recurso que escreve no perfil público, é a falha certa.
      porque: "reescreve a definição de um `check` que já existe (10 tipos -> 11)",
    },
    {
      de: "012-migrar-email-para-campos.sql",
      // A PRIMEIRA QUE MEXE EM DADO, e por isso a primeira cuja invisibilidade
      // aqui não é por forma nem por direção: ela não emite DDL nenhuma.
      // Reescreve linhas de `contacts` e de `automations`, e presença de coluna
      // não tem como ver isso — as colunas que ela toca (`contacts.campos` e
      // `automations.steps`) já estão nesta estrutura e na `000`, e continuariam
      // presentes se a migração não tivesse feito NADA.
      //
      // E AQUI ELA NÃO ESTÁ DO LADO ALTO DA TABELA DO TOPO, que é a diferença em
      // relação às seis acima. As outras não observáveis mudam restrição, e um
      // banco que não as recebeu RECUSA a escrita errada sozinho. Esta não tem
      // quem recuse: um banco que não a recebeu serve normalmente, e nada no
      // catálogo o distingue de um migrado.
      //
      // ELE SERVE DE VERDADE, E ISSO MUDOU EM 23/09/2026. Este parágrafo dizia
      // que um banco não migrado tinha passos `pedir_email` "que `conferir`
      // recusa e `interpretar` IGNORA — o fluxo pula o pedido e entrega o que
      // vem depois dele", e chamava isso de falha CALADA. `conferir`
      // (lib/steps.ts) passou a aceitar `pedir_email` como APELIDO de
      // `pedir_dado { campo: "email" }`: o passo não migrado é SERVIDO, pede o
      // dado e para esperando a resposta. O apelido existe para fechar a janela
      // do deploy, e o porquê inteiro está em
      // `docs/deploy/2026-09-23-a-012-sai-do-build.md`.
      //
      // O QUE CONTINUA VALENDO é a razão de esta entrada ser NÃO OBSERVÁVEL: a
      // `012` é limpeza de FORMATO, o apelido é temporário por decisão, e quem
      // responde "a limpeza aconteceu?" é `ESPERADAS_DADOS`, não o catálogo.
      //
      // ENTÃO POR QUE NÃO É CONFERIDA AQUI: porque a pergunta desta conferência
      // é sobre ESTRUTURA, e responder "existe passo `pedir_email` no banco?" é
      // varrer `automations.steps` de todas as contas em TODA partida de
      // instância — uma varredura de dado no caminho quente, para uma resposta
      // que só muda uma vez na vida. Quem a faz é `ESPERADAS_DADOS`
      // (scripts/migrar.mjs), DEPOIS de aplicar, uma vez por deploy, e lá ela
      // sai 1 e derruba o build. A divisão é a mesma da `006`: esta fica cega de
      // propósito, e a outra é quem enxerga.
      porque:
        "migra DADO (não emite DDL); quem a confere é `ESPERADAS_DADOS` em scripts/migrar.mjs",
    },
    {
      de: "013-bonus-gerados.sql",
      // A PRIMEIRA QUE É DE FEATURE, E NÃO DO PAINEL: ela cria `bonus_gerados`, a
      // tabela do gerador de bônus (app/bonus/). Ela é observável por presença, e
      // fica fora de `tabelas` DE PROPÓSITO: registrada lá, uma tabela que só o
      // /bonus lê faria o painel inteiro, DMs incluídas, se recusar a subir. Sem
      // ela, quebra só o /bonus, que diz "falta a migração 013". Quem confere as
      // colunas é testes-integracao/bonus-tabela.integracao.ts. Decidido pelo
      // Eduardo em 29/09/2026 (docs/specs/2026-09-29-gerador-de-bonus.md).
      porque:
        "tabela de FEATURE (bonus_gerados): a partida do painel não depende dela, de propósito",
    },
    {
      de: "014-carrosseis-gerados.sql",
      // A SEGUNDA TABELA DE FEATURE, pelo mesmo motivo da 013: `carrosseis_gerados` é do
      // gerador de carrossel (app/bonus/), e uma tabela que só ele lê não pode impedir o
      // painel inteiro de subir. Quem confere as colunas é
      // testes-integracao/bonus-carrossel-tabela.integracao.ts. Decidido pelo Eduardo em
      // 30/09/2026 (docs/specs/2026-09-30-gerador-de-carrossel.md).
      porque:
        "tabela de FEATURE (carrosseis_gerados): a partida do painel não depende dela, de propósito",
    },
    {
      de: "015-arte-do-carrossel.sql",
      // A COLUNA `arte` DA MESMA TABELA DE FEATURE, pelo mesmo motivo da 014: só a arte do
      // carrossel (app/bonus/) a lê, e ela não pode impedir o painel inteiro de subir. Quem
      // confere é testes-integracao/bonus-carrossel-tabela.integracao.ts. Decidido pelo Eduardo
      // em 01/10/2026 (docs/specs/2026-10-01-arte-do-carrossel.md).
      porque:
        "coluna de FEATURE (carrosseis_gerados.arte): a partida do painel não depende dela, de propósito",
    },
    {
      de: "016-carrossel-avulso.sql",
      // AS COLUNAS DO CARROSSEL AVULSO (`origem`, `labs_codigo`, `texto_a_mao`) na mesma tabela de
      // feature, pelo mesmo motivo da 014 e da 015: só o gerador (app/bonus/ e app/carrosseis/) as
      // lê, e elas não podem impedir o painel inteiro de subir. Quem confere é
      // testes-integracao/bonus-carrossel-tabela.integracao.ts. Decidido pelo Eduardo em
      // 06/10/2026 (docs/specs/2026-10-06-carrossel-avulso.md).
      porque:
        "colunas de FEATURE (carrosseis_gerados.origem, labs_codigo e texto_a_mao): a partida do painel não depende delas, de propósito",
    },
    {
      de: "017-carrossel-sem-palavra.sql",
      // A PALAVRA QUE PODE FALTAR E A AÇÃO DA CHAMADA (`acao_da_chamada`) na mesma tabela de feature,
      // pelo mesmo motivo da 014, da 015 e da 016: só o gerador (app/bonus/ e app/carrosseis/) as lê,
      // e elas não podem impedir o painel inteiro de subir. Quem confere é
      // testes-integracao/bonus-carrossel-tabela.integracao.ts. Decidido pelo Eduardo em
      // 08/10/2026 (docs/specs/2026-10-08-carrossel-sem-palavra.md).
      porque:
        "coluna de FEATURE (carrosseis_gerados.acao_da_chamada, e a palavra que pode faltar): a partida do painel não depende dela, de propósito",
    },
    {
      de: "018-imagens-geradas.sql",
      // A TERCEIRA TABELA DE FEATURE, pelo mesmo motivo da 013 e da 014: `imagens_geradas` é do criador
      // de imagem (app/bonus/), que conta nela o teto do dia e guarda a última descrição de cada slide,
      // e uma tabela que só ele lê não pode impedir o painel inteiro de subir. Quem confere as colunas é
      // testes-integracao/bonus-imagens-tabela.integracao.ts. Decidido pelo Eduardo em 09/10/2026
      // (docs/specs/2026-10-09-criador-de-imagem.md).
      porque:
        "tabela de FEATURE (imagens_geradas): a partida do painel não depende dela, de propósito",
    },
    {
      de: "019-rls-nas-tabelas.sql",
      // O RLS LIGADO EM TODA TABELA, sem nenhuma regra (varredura de segurança de 26/10/2026). Ela não
      // cria tabela nem coluna: muda um atributo da tabela (`relrowsecurity`), que presença não vê.
      //
      // E ELA FICA DO LADO CALADO DA TABELA DO TOPO: um banco que não a recebeu serve o painel
      // normalmente, porque o app entra como o dono, que passa por cima do RLS. O que muda é a API
      // pública do Supabase, que fica aberta sem avisar ninguém. Por isso a partida não a confere, e
      // quem confere é testes-integracao/rls-nas-tabelas.integracao.ts, que exige o RLS em toda tabela,
      // inclusive nas que uma migração futura criar, na rodada do `test:integracao` (que não está no
      // `verify` nem no build). Decidido pelo Eduardo em 26/10/2026.
      porque:
        "liga o RLS nas tabelas, um atributo da tabela que presença de coluna não vê; a partida do painel não depende dele",
    },
    {
      de: "020-sem-permissao-publica.sql",
      // A CHAVE PÚBLICA SEM PERMISSÃO NENHUMA (varredura de segurança de 26/10/2026, recomendação da
      // auditoria). Ela não cria tabela nem coluna: revoga permissões de `anon` e `authenticated`, que
      // só existem no Supabase, e os privilégios padrão do schema. Presença de coluna não vê nada disso.
      //
      // DO LADO CALADO, COMO A 019: um banco sem ela serve o painel normalmente, porque o app entra como
      // o dono. Quem confere é testes-integracao/sem-permissao-publica.integracao.ts. Decidido pelo
      // Eduardo em 26/10/2026.
      porque:
        "revoga permissões de papéis do Supabase, que presença de coluna não vê; a partida do painel não depende dela",
    },
    {
      de: "021-convites-de-conexao.sql",
      // A QUARTA TABELA DE FEATURE, pelo mesmo motivo da 013, da 014 e da 018: `convites_de_conexao` é do
      // link de convite (app/convite/ e app/api/oauth/convite/), que só ele lê, e ela não pode impedir o
      // painel inteiro de subir. Quem confere as colunas é testes-integracao/convites-tabela.integracao.ts.
      // Decidido pelo Eduardo em 03/11/2026 (docs/specs/2026-11-03-link-de-convite.md).
      porque:
        "tabela de FEATURE (convites_de_conexao): a partida do painel não depende dela, de propósito",
    },
    {
      de: "024-linkedin-conexoes.sql",
      // A QUINTA TABELA DE FEATURE, pelo mesmo motivo da 021: `linkedin_conexoes` e as colunas `rede` e
      // `conta_alvo` do convite são do LinkedIn (docs/specs/2026-11-06-linkedin-no-perfil.md, §1), que só ele
      // lê, e não podem impedir o painel inteiro de subir. Quem as confere é
      // testes-integracao/linkedin-tabela.integracao.ts.
      porque:
        "tabela e colunas de FEATURE (linkedin_conexoes; convites_de_conexao.rede e conta_alvo): a partida do painel não depende delas, de propósito",
    },
    {
      de: "025-fila-linkedin.sql",
      // A QUARTA DA FAMÍLIA DA 004, DA 008 E DA 010: alarga o `queue_kind_check` com o `publicacao_linkedin`
      // (docs/specs/2026-11-06-linkedin-no-perfil.md, §6). Do lado ALTO, como elas: um banco sem a 025 RECUSA a
      // linha do LinkedIn, e quem confere o texto inteiro da restrição é o `scripts/migrar.mjs`
      // (testes-integracao/conferencia-do-kind.integracao.ts).
      porque: "reescreve a definição de um `check` que já existe (11 tipos -> 12)",
    },
    {
      de: "026-auditoria-leitura.sql",
      // O PAPEL E AS TRÊS VIEWS DA AUDITORIA (docs/specs/2026-12-03-acesso-de-leitura.md), de FEATURE como a 021 e a
      // 024: só a auditoria os lê, e a partida do painel não depende deles, de propósito. O papel, presença de coluna
      // não vê; as colunas das views ela vê, mas a partida não as exige. Quem confere o papel e as views em todo deploy
      // é o scripts/migrar.mjs (testes-integracao/conferencia-da-auditoria.integracao.ts), e o que as views mostram, o
      // testes-integracao/auditoria-leitura.integracao.ts. AS VIEWS PRENDEM AS COLUNAS QUE LEEM, da queue e da events:
      // uma migração que apagar uma delas, ou mudar o tipo dela, é recusada pelo banco (a integração cai ao aplicar a
      // pasta, e o build de produção também): ela tem de recriar a view junto. O 548, o 549 e o 550, do ensaio de 7/12.
      porque:
        "papel e três views de FEATURE (só a auditoria os lê): a partida do painel não depende deles, de propósito",
    },
  ],
  // AS TABELAS QUE NASCEM DEPOIS DA BASE E QUE A PARTIDA EXIGE. A primeira é a dos logins (a 022,
  // docs/specs/2026-11-04-logins.md): ao contrário das tabelas de feature de `naoObservaveis`, sem
  // `logins` e `sessoes` ninguém entra no painel, e servir sem elas seria servir uma tela de entrar que
  // estoura. Decidido com o Eduardo em 04/11/2026. A `logins_contas` (a 023,
  // docs/specs/2026-11-05-contas-por-login.md) entra pelo mesmo motivo: sem ela o login comum não acha
  // conta nenhuma.
  tabelasDepois: [
    { tabela: "logins", de: "022-logins-e-sessoes.sql" },
    { tabela: "sessoes", de: "022-logins-e-sessoes.sql" },
    { tabela: "logins_contas", de: "023-logins-contas.sql" },
  ],
  // A migração que cria as oito tabelas de `tabelas`, acima.
  base: "000-esquema-base.sql",
} as const;

export const marcaDagua = MARCA_DAGUA;

/** O que falta no banco, em linguagem de gente. Lista vazia = está tudo lá. */
export function faltando(
  presentes: { table_name: string; column_name: string }[]
): string[] {
  const tabelas = new Set(presentes.map((p) => p.table_name));
  const colunas = new Set(presentes.map((p) => `${p.table_name}.${p.column_name}`));

  const falta: string[] = [];
  for (const t of MARCA_DAGUA.tabelas) {
    if (!tabelas.has(t)) falta.push(`tabela ausente: ${t} (migrations/000-esquema-base.sql)`);
  }
  for (const t of MARCA_DAGUA.tabelasDepois) {
    if (!tabelas.has(t.tabela)) falta.push(`tabela ausente: ${t.tabela} (migrations/${t.de})`);
  }
  for (const c of MARCA_DAGUA.colunas) {
    // Tabela que já faltou inteira não gera uma segunda queixa pela coluna: a
    // lista é para ser lida por quem vai consertar, e repetir a mesma causa em
    // duas linhas atrapalha.
    if (!tabelas.has(c.tabela)) continue;
    if (!colunas.has(`${c.tabela}.${c.coluna}`)) {
      falta.push(`coluna ausente: ${c.tabela}.${c.coluna} (migrations/${c.de})`);
    }
  }
  return falta;
}

/**
 * UMA ida ao banco. Medido contra este Postgres: 19 a 23 ms, devolvendo as 99
 * colunas do schema. Para comparar, o `ensureSchema()` que morava aqui ao lado
 * custava 49 idas e 1398 ms a frio, 26 delas pedindo trava exclusiva de tabela.
 *
 * `current_schema()` e não `'public'`: é o que faz esta conferência funcionar
 * dentro do schema descartável dos testes de integração, que é onde ela é
 * provada.
 */
export async function conferirEsquema(): Promise<void> {
  const presentes = (await sql().query(
    `select table_name, column_name from information_schema.columns
      where table_schema = current_schema()`
  )) as { table_name: string; column_name: string }[];

  // ZERO COLUNAS É UM CASO À PARTE, e ele precisa de nome próprio: um schema
  // vazio faria a lista de faltas ter 8 tabelas e nenhuma explicação. Quem cai
  // aqui não esqueceu uma migração — não rodou nenhuma.
  if (presentes.length === 0) {
    throw new Error(
      "ESQUEMA AUSENTE: o banco não tem tabela nenhuma neste schema.\n" +
        "  Rode as migrações antes de subir: `node scripts/migrar.mjs --aplicar --a-mao`.\n" +
        "  Desde 26/08 a aplicação NÃO cria mais o esquema sozinha (o `ensureSchema`\n" +
        "  foi apagado): quem o cria é `migrations/`, e só ela."
    );
  }

  const falta = faltando(presentes);
  if (falta.length) {
    throw new Error(
      "ESQUEMA DESATUALIZADO: o banco está atrás das migrações, e servir assim\n" +
        "seria pior do que não servir — uma coluna que falta é lida como\n" +
        "`undefined` por `select *`, e o motor decide diferente SEM ERRO NENHUM.\n" +
        "  Falta:\n" +
        falta.map((f) => `    - ${f}`).join("\n") +
        "\n  Conserto: `node scripts/migrar.mjs --aplicar --a-mao` (ou um deploy de\n" +
        "  produção, que roda a migração dentro do build)."
    );
  }
}

let conferido: Promise<void> | null = null;

/**
 * A conferência, uma vez por instância.
 *
 * Memoizada como o `ensureSchema` era, e pelo mesmo motivo: em serverless cada
 * instância atende muitas requisições, e pagar a ida ao banco em todas seria
 * desperdício. **E o esquecimento no erro também é o mesmo, de propósito**: uma
 * falha zera a memória, para que a próxima tentativa refaça a pergunta. Banco
 * fora do ar por um instante não pode envenenar a instância inteira; e um
 * esquema de fato desatualizado simplesmente falha de novo, ao custo de uma
 * consulta.
 */
export function exigirEsquema(): Promise<void> {
  if (!conferido) {
    conferido = conferirEsquema().catch((err) => {
      conferido = null;
      throw err;
    });
  }
  return conferido;
}
