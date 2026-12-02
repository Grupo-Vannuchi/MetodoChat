// Ícones SVG de traço (estilo lucide) — substituem emojis na interface.

function Svg({ className = "h-4 w-4", children }: { className?: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

type IconProps = { className?: string };

export function IconComment({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z" />
    </Svg>
  );
}

export function IconStory({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="10" strokeDasharray="4 3" />
      <circle cx="12" cy="12" r="4" />
    </Svg>
  );
}

export function IconSend({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </Svg>
  );
}

// A PORTA DE ENTRADA (o gatilho `abertura`) — a marca de canal do quarto
// gatilho, ao lado de `IconComment`, `IconStory` e `IconSend`.
//
// É uma PORTA, e não o cadeado de `IconPortao`: aquele é o bloco "pedir follow",
// e a palavra "portão" ali quer dizer "ninguém passa". Aqui é o contrário — é
// por onde se entra —, e os dois desenhos precisam ser distinguíveis a 20px na
// lista de automações. Cadeado é uma caixa com um arco em cima; a porta é um
// retângulo alto, encostado no chão, com a maçaneta ao lado da fresta.
//
// TAMBÉM NÃO É `IconTap`: o toque já é a marca de "o fluxo para aqui" na prévia
// (`editor/previa`) e no ícone da mensagem com botão, e reusá-lo aqui poria a
// mesma forma sobre duas ideias sem parentesco.
export function IconPorta({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17" />
      <path d="M3 21h18" />
      <path d="M14.5 12h.5" />
    </Svg>
  );
}

export function IconCamera({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M20 7h-3l-2-3H9L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Z" />
      <circle cx="12" cy="13" r="3" />
    </Svg>
  );
}

export function IconImage({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
    </Svg>
  );
}

export function IconBaixar({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 15V3" />
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5" />
    </Svg>
  );
}

export function IconMic({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </Svg>
  );
}

export function IconSmile({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2" />
      <line x1="9" x2="9.01" y1="9" y2="9" />
      <line x1="15" x2="15.01" y1="9" y2="9" />
    </Svg>
  );
}

export function IconPhone({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c1 .3 2 .6 3 .7a2 2 0 0 1 1.6 2z" />
    </Svg>
  );
}

export function IconVideo({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m22 8-6 4 6 4V8z" />
      <rect x="2" y="6" width="14" height="12" rx="2" />
    </Svg>
  );
}

export function IconChevronLeft({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m15 18-6-6 6-6" />
    </Svg>
  );
}

export function IconWifi({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M5 12.55a11 11 0 0 1 14.08 0" />
      <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
      <circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconClock({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </Svg>
  );
}

export function IconTap({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M9 11V5a2 2 0 0 1 4 0v6" />
      <path d="M13 9a2 2 0 0 1 4 0v2a7 7 0 0 1-7 7 7 7 0 0 1-6.4-4.2l-1.3-3.1a1.9 1.9 0 0 1 3.3-1.9L7 11" />
    </Svg>
  );
}

export function IconHome({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </Svg>
  );
}

export function IconZap({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
    </Svg>
  );
}

export function IconStore({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M3 9h18l-1.6-5.3A1 1 0 0 0 18.5 3h-13a1 1 0 0 0-.9.7L3 9z" />
      <path d="M4.5 9v10a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V9" />
      <path d="M9.5 20v-5.5h5V20" />
    </Svg>
  );
}

export function IconMail({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m2 7 10 6 10-6" />
    </Svg>
  );
}

export function IconUsers({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Svg>
  );
}

export function IconActivity({ className }: IconProps) {
  return (
    <Svg className={className}>
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </Svg>
  );
}

// O icone de Desempenho: tres barras, que e literalmente o que a tela mostra.
// Nao e um "grafico de linha subindo" — a metrica desta tela pode cair, e um
// icone que so sabe subir prometeria uma leitura que os numeros nao garantem.
export function IconBars({ className }: IconProps) {
  return (
    <Svg className={className}>
      <line x1="6" y1="20" x2="6" y2="13" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="18" y1="20" x2="18" y2="9" />
    </Svg>
  );
}

export function IconSettings({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  );
}

export function IconSun({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </Svg>
  );
}

export function IconMoon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </Svg>
  );
}

export function IconMenu({ className }: IconProps) {
  return (
    <Svg className={className}>
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="18" y2="18" />
    </Svg>
  );
}

export function IconX({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </Svg>
  );
}

export function IconAlert({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" x2="12" y1="9" y2="13" />
      <line x1="12" x2="12.01" y1="17" y2="17" />
    </Svg>
  );
}

/* ------------------------------------------------------------------------- */
/* OS ÍCONES DOS BLOCOS — a paleta do editor (`app/automacoes/editor/paleta`)  */
/* virou uma faixa de ícones, sem rótulo à vista, e estes são os desenhos que  */
/* passaram a carregar o significado sozinhos.                                 */
/*                                                                            */
/* A REGRA QUE ORGANIZA ESTE GRUPO É A SILHUETA, e não o detalhe: na faixa     */
/* eles saem a 22px, e a essa altura o que separa dois ícones é o CONTORNO     */
/* GERAL — uma forma, duas formas, uma forma com algo escapando dela. Detalhe  */
/* interno some. Por isso cada um dos TREZE tem um contorno diferente, e não   */
/* só um miolo diferente.                                                      */
/*                                                                            */
/* TRÊS DOS TREZE NÃO ESTÃO AQUI, e a ausência é reúso deliberado:            */
/*   `esperar`     → `IconClock`, logo acima. É o MESMO ícone que a prévia     */
/*                   (`editor/previa`) usa na legenda de tempo, e desenhar um  */
/*                   segundo relógio faria a mesma ideia ter dois desenhos.    */
/*   `pedir_email` → `IconMail`. Idem: é o ícone da parada de e-mail da prévia.*/
/*   `pedir_telefone` → `IconPhone`, logo acima. Mesma regra: já existe um     */
/*                   telefone desenhado nesta base, e a ideia é a mesma.       */
/*                                                                            */
/* OS CINCO PEDIDOS DE DADO SÃO IRMÃOS COMO OS QUATRO DE MENSAGEM — os cinco   */
/* salvam `tipo: "pedir_dado"` (ver `editor/modelos`) e só o `campo` muda.     */
/* Aqui, porém, eles NÃO partem de uma forma comum: o que o dono procura na    */
/* faixa é O DADO ("onde está o telefone?"), não o mecanismo. Cada um é o      */
/* desenho da COISA pedida — envelope, telefone, pessoa, calendário — e o      */
/* quinto, que não pede coisa nenhuma, é o par de chaves da variável.          */
/*                                                                            */
/* OS QUATRO DE MENSAGEM SÃO IRMÃOS DE PROPÓSITO — os quatro salvam            */
/* `tipo: "dm"` (ver `editor/modelos`), e a tela é o único lugar onde a        */
/* diferença entre eles aparece. Os quatro partem do MESMO balão retangular    */
/* com rabinho embaixo à esquerda. O que muda é o que acontece FORA do balão:  */
/*                                                                            */
/*   MENSAGEM ......... balão sozinho, com duas linhas de texto.               */
/*   MENSAGEM COM BOTÃO balão + pílula solta embaixo + o toque (ponto e onda). */
/*   MENSAGEM COM LINK. balão com a seta saindo pelo canto de cima.            */
/*   MENSAGEM COM OPÇÕES balão + DUAS pílulas lado a lado embaixo.             */
/*                                                                            */
/* O DO BOTÃO É O QUE MAIS SE AFASTA, e isso não é gosto: é ele que PARA O     */
/* FLUXO (`esperaResposta`, lib/steps.ts), e essa diferença é invisível no     */
/* dado — ela já causou defeito, um lembrete salvo sem link que virou parada   */
/* dura. É o único dos três com DUAS formas separadas na silhueta, e o toque   */
/* repete o `IconTap` que a prévia usa na marca "o fluxo para aqui".           */
/* ------------------------------------------------------------------------- */

// MENSAGEM (`dm`) — o balão base da família, com duas linhas de texto.
export function IconMensagem({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M20 4H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2v4l4.5-4H20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z" />
      <path d="M6 8h10" />
      <path d="M6 11.5h6" />
    </Svg>
  );
}

// MENSAGEM COM BOTÃO (`dm_botao`) — o balão sobe, e embaixo dele fica a pílula
// de resposta rápida com o toque. Duas formas separadas: é o único da família
// com essa silhueta, e é o que o fluxo espera.
export function IconMensagemBotao({ className }: IconProps) {
  return (
    <Svg className={className}>
      {/* O BALÃO SOBE E O RABINHO ENCURTA para abrir uma folga de verdade entre
          ele e a pílula. Na primeira versão o rabinho terminava a 15 e a pílula
          começava a 15,5 — com traço de 2 as duas bordas se encostavam, e a 22px
          o resultado lia como UMA forma só, que é justamente o contrário do que
          este ícone precisa mostrar. */}
      <path d="M20 1.5H4a2 2 0 0 0-2 2V8a2 2 0 0 0 2 2h1v2.5L8.5 10H20a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2Z" />
      <rect x="2" y="16" width="12" height="6" rx="3" />
      <circle cx="18" cy="19" r="1.4" fill="currentColor" stroke="none" />
      <path d="M20.8 16.5a3.6 3.6 0 0 1 0 5" />
    </Svg>
  );
}

// MENSAGEM COM LINK (`dm_link`) — o balão fica ABERTO no canto de cima, e a
// seta sai por ali. O fluxo não para: o botão abre um endereço e a conversa
// segue, e a seta que escapa é isso desenhado.
export function IconMensagemLink({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 4H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2v4l4.5-4H18a2 2 0 0 0 2-2v-3" />
      <path d="M15 3h6v6" />
      <path d="m21 3-6.5 6.5" />
    </Svg>
  );
}

// MENSAGEM COM OPÇÕES (`dm_opcoes`) — o balão sobe igual ao do botão, e
// embaixo dele ficam DUAS pílulas lado a lado. A silhueta é a diferença: uma
// pílula larga com o toque ao lado é "um botão a tocar"; duas pílulas menores,
// separadas, são "escolha uma das duas", que é o que este bloco faz.
//
// O TOQUE (`IconTap`) NÃO SE REPETE AQUI de propósito. Ele é a marca de "o
// fluxo para", e o menu também para (`esperaResposta`, lib/steps.ts) — mas
// desenhá-lo nos dois deixaria os dois ícones com o mesmo apêndice à direita, e
// a 22px é justamente esse apêndice que hoje separa o "com botão" dos outros
// dois da família. O que este ícone precisa dizer primeiro é ESCOLHA.
//
// A FOLGA ENTRE AS DUAS PÍLULAS é de 4 unidades (x=10 até x=14) pelo motivo
// medido em `IconMensagemBotao`: com traço de 2, duas bordas a menos de 2
// unidades de distância se encostam e as duas formas leem como uma só — que
// aqui apagaria a única coisa que o desenho tem a dizer.
export function IconMensagemOpcoes({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M20 1.5H4a2 2 0 0 0-2 2V8a2 2 0 0 0 2 2h1v2.5L8.5 10H20a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2Z" />
      <rect x="2" y="16" width="8" height="6" rx="3" />
      <rect x="14" y="16" width="8" height="6" rx="3" />
    </Svg>
  );
}

// PORTÃO · PEDIR FOLLOW (`pedir_follow`) — o cadeado.
//
// O desenho diz PORTÃO, não "seguir", e a escolha é essa de propósito: o que
// distingue este bloco do `pedir_dado` — o outro que também espera resposta —
// é ser o único que a regra do portão (`atravessandoOPortao`, lib/steps.ts)
// reavalia. Quem chega adiante por outro caminho volta para cá. O nome sai no
// `title` da faixa; o que o ícone precisa carregar é "ninguém passa".
export function IconPortao({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="3" y="10" width="18" height="11" rx="2" />
      <path d="M7.5 10V6.5a4.5 4.5 0 0 1 9 0V10" />
      <path d="M12 14v3" />
    </Svg>
  );
}

// RESPOSTA PÚBLICA (`resposta_publica`) — o megafone.
//
// NÃO é um quarto balão, e a ausência de balão é o ponto: este bloco é o único
// que NÃO sai na conversa — ele é publicado no comentário do post, à vista de
// todo mundo. Um balão o poria na mesma família dos três de mensagem, que é
// exatamente a confusão que o desenho tem de evitar; `IconComment`, que a
// prévia usa na marca deste bloco, seria o quarto balão da faixa.
export function IconRespostaPublica({ className }: IconProps) {
  return (
    <Svg className={className}>
      {/* O CORNO INCLINADO COM O CABO, e não um cone com ondas: o cone com
          ondas é o ícone de VOLUME, e foi o que ele parecia na primeira versão
          — medido na faixa, a 22px e ampliado. Inclinado e com o cabo embaixo
          ele vira megafone, que é o que a marca precisa dizer. */}
      <path d="m3 11 18-5v12L3 14v-3Z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </Svg>
  );
}

// PEDIR NOME (`pedir_dado` com `campo: "nome_informado"`) — a pessoa.
//
// Cabeça e ombros, e não o grupo de `IconUsers`: o bloco pergunta o nome de UMA
// pessoa, a que está conversando. O grupo diria "contatos", que é outra tela.
export function IconPessoa({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
    </Svg>
  );
}

// PEDIR NASCIMENTO (`pedir_dado` com `campo: "nascimento"`) — o calendário.
//
// NÃO É O `IconClock` da espera, e a distinção é o ponto: o relógio desta base
// significa TEMPO QUE PASSA (a espera do bloco, a legenda da prévia), e
// nascimento é uma DATA. Na faixa os dois ficam a poucos ícones de distância, e
// dois relógios ali seriam dois blocos com o mesmo significado aparente.
export function IconCalendario({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
    </Svg>
  );
}

// PEDIR OUTRO DADO (`pedir_dado` com `campo: "livre"`) — as chaves da variável.
//
// Os outros quatro desenham a COISA pedida; este não tem coisa nenhuma para
// desenhar, porque quem escolhe a pergunta é o dono. O que ele tem de único é
// justamente o nome do campo que ele inventa, e que vira `{{cidade}}` numa
// mensagem — então o desenho é o par de chaves, que é o que o dono vai ver no
// painel embaixo do que digitar. Silhueta aberta, sem caixa: não se confunde com
// o portão nem com nenhum dos quatro balões a 22px.
export function IconCampoLivre({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M8 4a3 3 0 0 0-3 3v2a3 3 0 0 1-3 3 3 3 0 0 1 3 3v2a3 3 0 0 0 3 3" />
      <path d="M16 4a3 3 0 0 1 3 3v2a3 3 0 0 0 3 3 3 3 0 0 0-3 3v2a3 3 0 0 1-3 3" />
    </Svg>
  );
}

// CORAÇÃOZINHO (`reagir_story`) — a reação. O bloco nasce com ❤️, e o coração
// é a única forma da faixa que não é nem caixa nem balão.
export function IconCoracao({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />
    </Svg>
  );
}

// -----------------------------------------------------------------------------
// O DESENHO DE CADA CAMPO, NUM DONO SÓ — a paleta e a prévia leem daqui.
//
// A doutrina desta tabela está escrita nos ícones acima: cada um é o desenho da
// COISA pedida. Ela nasceu porque a prévia contradizia a paleta na mesma tela —
// a faixa desenhava um telefone no item "Pedir telefone" e a marca de parada da
// prévia desenhava um ENVELOPE em cima do mesmo bloco, para os cinco campos.
// Duas tabelas de ícone para a mesma pergunta ("que dado é este?") divergem na
// primeira mudança, e essa já tinha divergido antes de existir a segunda.
//
// A CHAVE É O `campo` DO PASSO (lib/campos.ts), e não a chave do item da paleta:
// é o `campo` que o bloco carrega no banco, é por ele que a prévia pergunta, e é
// ele que sobrevive a um rearranjo da faixa. `"livre"` entra porque é campo
// válido de `pedir_dado` sem estar em `CAMPOS` — o porquê está em lib/campos.ts.
//
// QUEM NÃO ESTÁ AQUI não ganha desenho inventado: quem lê trata a ausência
// (`campo` de automação antiga, ou `steps` editado por fora).
export const ICONE_DO_CAMPO: Record<string, (p: IconProps) => React.JSX.Element> = {
  email: IconMail,
  telefone: IconPhone,
  nome_informado: IconPessoa,
  nascimento: IconCalendario,
  livre: IconCampoLivre,
};

