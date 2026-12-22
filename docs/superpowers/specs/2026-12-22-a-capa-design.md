# A capa: projeto do novo site

Data: 22/12/2026. Situação: construído. O pedido de 22/12 (carros com cara de Brasil, público mais exigente e explicação completa na rolagem) mudou partes do texto abaixo; vale a seção "O que mudou na construção".

## Por que

O site atual funciona, mas o dono achou os componentes genéricos. Ele quer algo inédito, com animações
marcantes, modelos bonitos e que não pese. Escolheu a ideia do carro debaixo da capa e aprovou o teste.

A ideia em uma frase: **consórcio é um bem que já está reservado para você, e só não se sabe o dia em que a
capa sai.** Toda seção usa a mesma imagem para explicar uma parte disso.

## Objetivos

1. A pessoa lembra do site e entende consórcio sem ler um texto longo.
2. Ela simula e chama no WhatsApp ou pede a simulação oficial com a mesma facilidade de hoje.
3. O que aparece quando a capa sai é bonito de verdade.
4. Abre rápido no celular com 4G.

## O que não entra

- Simulação de lance, PDF para o cliente, integração com o CRM, estatísticas de visita e página de privacidade.
  Continuam em `docs/pendencias.md`.
- Mudança em taxas, prazos ou regras de cálculo. `src/config.ts` e `src/lib/sim.ts` ficam como estão.
- Logo do Itaú, enquanto não houver autorização.
- Som.

## O que faria isto dar errado

- A animação esconder o valor da parcela ou o botão de contato.
- Prometer data. A capa sair quando a pessoa puxa é uma demonstração, e a página precisa dizer isso.
- Mostrar carro de luxo para quem simulou carta de entrada.
- Travar em celular comum.

## Caminhos considerados

| Caminho | A favor | Contra |
| --- | --- | --- |
| **1. Um galpão 3D só, e a página anda dentro dele (escolhido)** | É a ideia inteira. Um único cenário serve a todas as seções, então o peso é pago uma vez | É o mais trabalhoso |
| 2. A capa só no topo e o resto como hoje | Rápido e barato | O resto continua genérico, que é a queixa |
| 3. Vídeo pronto controlado pela rolagem | Imagem de cinema | Pesa vários MB, não responde ao dedo nem à simulação |

O dono escolheu a ideia e pediu que ela valesse para o site inteiro. O caminho técnico é escolha nossa.

## A página

Fundo escuro do começo ao fim (verde quase preto, luz quente), âmbar só na capa e na ação principal. O cenário 3D
fica fixo atrás; o texto e os controles são HTML comum por cima, legíveis e acessíveis.

### 1. Abertura e simulador

A capa cai do alto e assenta sobre o bem. Título: "Já tem o seu nome. Só falta o dia."

```
┌───────────────────────────────────────────────┐
│ 4F Motors · seções             WhatsApp      │
│ Já tem o seu nome.                            │
│ Só falta o dia.                               │
│              ╭──── capa âmbar ────╮           │
│          ╭───╯                    ╰───╮       │
│ ─────────────────── chão ──────────────────── │
│ Quero [um carro] de [R$ 100.000] em [100 meses]│
│ R$ 633,00 por mês até ser contemplado         │
│ [Pedir simulação oficial]   Puxar a capa      │
└───────────────────────────────────────────────┘
```

- O simulador vira uma frase com três partes editáveis. Tocar em uma abre uma folha com as opções daquela parte:
  tipo de bem; valor, por carta ou por parcela; prazo e plano (reduzida ou cheia). No computador a folha abre
  acima da frase; no celular, sobe da base da tela. Todas as funções do simulador atual continuam.
- Mudar o valor dentro da mesma faixa estica ou solta a capa de leve. Mudar de faixa ou de bem levanta a capa e
  ela cai sobre a nova forma.
- O cabeçalho mantém o nome 4F Motors, os atalhos e a linha "Representante autorizada do Consórcio Itaú".
- Passar o dedo ou o mouse faz o pano ondular. Arrastar a capa ou tocar em "Puxar a capa" revela o bem.
  Descoberto, dá para girar o bem arrastando de lado, e o botão vira "Cobrir de novo".
- Junto da parcela ficam os avisos de hoje: valor de referência, parcela que sobe depois da contemplação e
  "Ver o que entra nessa conta".
- Ao revelar, o título vira "Chegou o dia." com a linha: "Demonstração. A contemplação é por sorteio ou lance,
  sem data garantida."
- Moto e pesados não têm tabela. A frase fica "Quero uma moto" e o preço vira "sai na simulação oficial", como hoje.

### 2. O grupo

Ao rolar, a câmera sobe e as luzes do galpão acendem: são centenas de bens cobertos, em fileiras. O seu tem a capa
branca. Os meses passam sozinhos e a cada mês duas capas saem voando. O controle de meses, "Sortear de novo",
os textos de sorteio e lance e o aviso de ilustração continuam os de hoje.

- Número de cotas igual ao de hoje: prazo × 2 (de 120 a 560).
- Os bens do grupo são versões simples do modelo escolhido, vistas de longe.

### 3. Consórcio e financiamento

Dois lugares lado a lado. À esquerda, o seu bem coberto; à direita, o mesmo bem descoberto desde o primeiro dia.
No chão, na frente de cada um, uma faixa de tecido se desenrola no comprimento do total pago: âmbar para o consórcio,
vermelho-escuro para os juros do financiamento. Os valores, a economia, "o outro lado da conta" e a nota com as
hipóteses continuam. A seção some quando não há tabela, como hoje.

### 4. Segurança e dúvidas

O cenário escurece e para de animar, para dar descanso e economizar bateria. O aviso do boleto vira uma frase grande.
As dúvidas viram uma lista de perguntas escritas por extenso, com a resposta abrindo embaixo.

### 5. A sua vez

A capa volta com a simulação da pessoa bordada na barra (valor e prazo). Ela puxa e o bem
aparece. "Pedir simulação oficial" e "Chamar no WhatsApp" estão visíveis desde o começo e só ganham destaque
quando a capa sai: o contato nunca depende da animação. Depois vem o rodapé atual.

### Sempre à mão

A parcela e o botão de pedido ficam em uma barra fina depois que o simulador sai da tela, no celular e no
computador. Sem tabela, a barra mostra só o pedido; quando nenhuma carta cabe no limite, ela some, como hoje. A janela do pedido mantém campos, validação, protocolo e mensagem atuais, com o visual escuro.

## Os modelos

Todos gratuitos, com uso comercial liberado (licença CC BY 4.0). Nada gerado por IA e nenhum crédito gasto.

| Bem | Quando aparece | Origem | Triângulos | Comprimido |
| --- | --- | --- | --- | --- |
| Hatch | carro abaixo de R$ 120 mil | Hot Hatchback, vinish.dev | 63 mil | 272 KB |
| SUV | carro de R$ 120 mil a R$ 350 mil | Luxury SUV, vinish.dev | 60 mil | 272 KB |
| Esportivo | carro acima de R$ 350 mil | Car Concept, Khronos | 62 mil | 260 KB |
| Casa | imóvel até R$ 800 mil | Flat Roof Villa, vinish.dev | 3 mil | 193 KB |
| Sobrado | imóvel acima de R$ 800 mil | Cantilever Villa, vinish.dev | 2 mil | 183 KB |
| Moto | moto | Street Motorcycle, vinish.dev | 55 mil | 223 KB |
| Caminhão | pesados | Box Truck, vinish.dev | 51 mil | 195 KB |

- Arquivos originais: `https://models.vinish.dev/realistic-cars/` (`hot-hatchback.glb`, `luxury-suv.glb`),
  `https://models.vinish.dev/motorcycles/street-motorcycle.glb`, `https://vinish-models.pages.dev/modern-villas/`
  (`flat-roof-villa.glb`, `cantilever-villa.glb`) e `https://vinish-models.pages.dev/trucks/box-truck.glb`.
- O autor declara desenhos próprios, sem marcas nem logos. As placas ficam lisas; "4F" entra na construção.
- **Preparação:** nos veículos, saem as texturas e a malha é simplificada; nas casas, as texturas ficam em 512 px.
  Cores trocadas para a paleta do site: hatch claro, SUV cinza-esverdeado, caminhão verde com faixa âmbar.
- Nas casas, ao sair a capa as janelas acendem por dentro, no lugar dos faróis.
- **Régua de qualidade:** o dono vê os sete na cena do teste e aprova antes de entrarem no site.
- As faixas de valor acima substituem as de `src/tresd/modelos.ts`.
- O esportivo teve os logos e texturas da Khronos removidos. O rodapé ganha uma linha de
  créditos discreta para a Khronos e o vinish.dev, dizendo que os modelos foram modificados.

## Peso e velocidade

Medido hoje, comprimido: 126 KB de código da página e 147 KB do motor 3D, mais as fontes. O esportivo caiu de
10 MB para 260 KB.

| Parte | Limite, comprimido |
| --- | --- |
| Página utilizável, sem 3D | 260 KB, com fontes |
| Motor 3D e cenário | 200 KB |
| Cada modelo | 350 KB, no máximo 70 mil triângulos |
| Primeira visita completa (um modelo) | 850 KB |

- Texto, simulador e botões funcionam antes de o 3D chegar. Os outros modelos só baixam quando são escolhidos.
- O pano é calculado em um processo separado, para nunca travar a rolagem ou os botões.
- Meta de 60 quadros por segundo no computador e pelo menos 30 em celular intermediário. Se cair, a qualidade
  desce em degraus: resolução, reflexo do chão, sombra, malha do pano.
- O cenário só desenha quando está visível e algo se move. A capa assentada respira por alguns segundos e para; volta
  a se mexer com o toque.
- Centenas de capas do grupo usam uma forma gravada uma vez e repetida, não centenas de cálculos. As que voam
  tocam um movimento gravado.
- Com "reduzir movimento": o cenário 3D continua, parado, e a capa troca de coberta para descoberta sem voo.
- Sem 3D no aparelho: imagens da mesma cena, coberta e descoberta, uma dupla por modelo. O grupo usa a grade de
  pontos que já existe hoje.

## Regras que valem para tudo

- Texto em contraste mínimo de 4,5:1 mesmo sobre o cenário; tudo operável por teclado; o que a animação mostra
  também existe em texto.
- Rolagem normal do navegador, sem prender a página. No celular, deslizar na vertical sempre rola, mesmo
  sobre a capa; puxar é arrastar de lado ou tocar no botão. Com o mouse, puxa em qualquer direção.
- Nada de promessa de data nem de contemplação. O título "Já tem o seu nome. Só falta o dia." sempre aparece com a
  linha "por sorteio ou lance, sem data garantida" por perto. Antes de publicar, o dono confirma a frase com o
  contato dele no Itaú; se não passar, troca-se o texto e o conceito continua.

## Como saber que ficou pronto

1. Os testes de cálculo atuais passam sem alteração.
2. Fluxo completo até o link do WhatsApp em computador e celular simulado, com 3D, sem 3D e com movimento reduzido.
3. Limites de peso conferidos no pacote final.
4. Capturas de cada seção revisadas nos sete modelos.
5. Teste do dono no celular dele antes de publicar, com o arquivo único do site. Publicar em um endereço é um passo
   à parte, com autorização própria.

## O que fica com quem constrói

Movimento exato da câmera, curvas de animação, textos de apoio curtos, organização do código, formato das gravações
e ordem de construção, desde que a abertura fique pronta primeiro para o dono ver.

## O que mudou na construção

- **Ordem da página:** abertura, a história do consórcio em sete cenas, sorteio interativo, do que é feita a parcela,
  lance com números, consórcio × financiamento, para quem serve e para quem não serve, passo a passo até a chave,
  segurança, dúvidas com glossário, "Esta é a sua" e rodapé.
- **A cor da pessoa é sempre âmbar**, também no grupo. As outras capas são verdes.
- **Nove modelos:** entraram sedã e picape. Carros, picape e caminhão usam placa Mercosul. Não há modelo de marca real:
  os gratuitos que existem são cópias sem licença. Para isso, usar fotos da loja ou comprar um modelo licenciado.
- **Carro que aparece por valor:** hatch até R$ 100 mil, sedã até R$ 150 mil, SUV até R$ 350 mil, esportivo acima.
  A pessoa pode trocar a carroceria sem mudar o valor.
- **Valor inicial do carro:** R$ 180 mil, para a primeira imagem ser o SUV.
- **Peso medido:** 664 KB na primeira visita.
