# Pendências do site de consórcio

Situação em 12/12/2026. O site funciona e está no branch `claude/beautiful-maxwell-c4hkq3`, ainda sem endereço público.

| Pendência | Situação |
| --- | --- |
| WhatsApp exclusivo do consórcio | Falta configurar |
| CNPJ da 4F Motors | Falta preencher |
| Integração com o CRM | Falta confirmar em produção |
| Política de privacidade | Falta detalhar |
| Recebimento das propostas | Precisa validar |

## 1. WhatsApp exclusivo do consórcio

**Situação:** falta configurar.

- O campo `site.whatsapp` em `src/config.ts` está vazio.
- Enquanto estiver vazio, todos os botões de WhatsApp abrem a conversa com a mensagem pronta, mas sem destinatário: a pessoa precisa escolher o contato sozinha.
- O único número encontrado nos repositórios é o 55 11 2594-0518, que é o canal de venda de carros da loja. Ele aparece só na pergunta "Quero ver os carros da loja" e não recebe propostas de consórcio.

**Para resolver:** informar o número do consórcio com DDI e DDD, só dígitos (exemplo: `5511999998888`), e preencher `site.whatsapp`.

## 2. CNPJ da 4F Motors

**Situação:** falta preencher.

- O campo `site.empresa.cnpj` em `src/config.ts` está vazio.
- O rodapé mostra "CNPJ: A DEFINIR" em destaque até ser preenchido.
- O CNPJ não está em nenhum dos repositórios consultados.
- A administradora já está preenchida: Itaú Administradora de Consórcios Ltda., CNPJ 00.000.776/0001-01.

**Para resolver:** informar o CNPJ e conferir se a razão social no rodapé deve ser "4F Motors" ou o nome completo da empresa.

## 3. Integração com o CRM

**Situação:** falta confirmar em produção.

- O site já sabe enviar cada pedido em JSON para um endereço definido na variável `VITE_LEAD_WEBHOOK` (ver `.env.example`).
- Essa variável está vazia. Hoje nenhum pedido chega ao CRM.
- Não existe ainda, no CRM oficial (`consignacaocrm`), um endereço confirmado para receber esses pedidos. Não foi possível ler o banco do CRM nesta sessão (permissão negada).

**Para resolver:**
1. Definir no CRM o endereço que recebe os pedidos do site.
2. Preencher `VITE_LEAD_WEBHOOK` na hospedagem.
3. Enviar um pedido de teste pelo site publicado e conferir se ele aparece no CRM.

## 4. Política de privacidade

**Situação:** falta detalhar.

- O site coleta nome, celular, cidade (opcional), CPF e data de nascimento.
- Hoje existe só uma frase no rodapé ("Seus dados são usados apenas para atender ao seu pedido de simulação ou contato, conforme a LGPD") e a caixa de autorização no formulário.
- Não existe uma página de política de privacidade.

**Para resolver:** escrever a política com, no mínimo: quem é o responsável pelos dados (razão social e CNPJ da 4F Motors), quais dados são coletados e para quê, com quem são compartilhados (Itaú), por quanto tempo ficam guardados e o contato para pedir correção ou exclusão. Depois, ligar essa página ao formulário e ao rodapé. Vale revisão de um advogado.

## 5. Recebimento das propostas

**Situação:** precisa validar.

Como funciona hoje:

- Ao enviar o formulário, o site gera um protocolo e mostra o botão "Enviar pelo WhatsApp".
- A mensagem do WhatsApp leva: bem, valor da carta, prazo, plano, parcela de referência, nome, cidade e protocolo.
- **CPF e data de nascimento não vão na mensagem do WhatsApp.** Eles só são enviados pelo caminho do CRM (item 3).
- O site não guarda nada. Se a pessoa não tocar em "Enviar pelo WhatsApp" e o CRM não estiver ligado, o pedido se perde.

Consequência: enquanto os itens 1 e 3 estiverem pendentes, a equipe não recebe o CPF e a data de nascimento e precisa pedir de novo na conversa.

**Para validar:**
1. Com o número do item 1 preenchido, fazer um pedido de teste no celular e conferir se a mensagem chega no WhatsApp certo.
2. Com o item 3 ligado, conferir se CPF e data de nascimento chegam ao CRM.
3. Decidir quem da equipe responde e em quanto tempo (o site promete atendimento todos os dias, das 9h às 18h, exceto feriados).

## Outros pontos em aberto

- **Moto e pesados:** não há tabela de referência nos documentos do consórcio. O site mostra "sai na simulação oficial" em vez de um valor.
- **Comparativo com financiamento:** usa taxas supostas (1,9% ao mês para carro, 0,95% para imóvel). O site avisa que é hipótese. Trocar se a loja tiver taxas reais.
- **Publicação:** o site ainda não tem endereço. Falta escolher hospedagem e domínio.
