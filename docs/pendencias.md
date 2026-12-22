# Pendências do site de consórcio

Situação em 22/12/2026. O site funciona e está no branch `claude/beautiful-maxwell-c4hkq3`, ainda sem endereço público.

| Pendência | Situação |
| --- | --- |
| WhatsApp exclusivo do consórcio | Resolvido |
| CNPJ da 4F Motors | Resolvido |
| Integração com o CRM | Falta confirmar em produção |
| Política de privacidade | Falta detalhar |
| Recebimento das propostas | Precisa validar |

## 1. WhatsApp exclusivo do consórcio

**Situação:** resolvido.

- Número: +55 11 97590-8030, cadastrado no CRM oficial como "4F CONSORCIO" (conectado, com a IA ligada).
- Preenchido em `site.whatsapp` (`src/config.ts`). Todos os botões de WhatsApp do site abrem a conversa com esse número.
- O 55 11 2594-0518 continua sendo só o canal de venda de carros da loja, usado na pergunta "Quero ver os carros da loja".

## 2. CNPJ da 4F Motors

**Situação:** resolvido.

- Razão social: 4F Motors Comércio de Veículos e Serviços Ltda.
- CNPJ: 39.514.762/0001-41 (tirado de documentos da loja no Google Drive).
- Preenchido em `site.empresa` (`src/config.ts`) e mostrado no rodapé.
- A administradora segue: Itaú Administradora de Consórcios Ltda., CNPJ 00.000.776/0001-01.

## 3. Integração com o CRM

**Situação:** falta confirmar em produção.

- O site já sabe enviar cada pedido em JSON para um endereço definido na variável `VITE_LEAD_WEBHOOK` (ver `.env.example`).
- Essa variável está vazia. Hoje nenhum pedido chega ao CRM.
- O CRM oficial (`consignacaocrm`) já tem as tabelas `consortium_leads` e `consortium_proposals`, mas não há um endereço confirmado para receber os pedidos do site.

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

Consequência: enquanto o item 3 estiver pendente, a equipe não recebe o CPF e a data de nascimento e precisa pedir de novo na conversa.

**Para validar:**
1. Fazer um pedido de teste no celular e conferir se a mensagem chega no WhatsApp certo.
2. Com o item 3 ligado, conferir se CPF e data de nascimento chegam ao CRM.
3. Decidir quem da equipe responde e em quanto tempo (o site promete atendimento todos os dias, das 9h às 18h, exceto feriados).

## Outros pontos em aberto

- **Moto e pesados:** não há tabela de referência nos documentos do consórcio. O site mostra "sai na simulação oficial" em vez de um valor.
- **Taxas da referência:** vêm do simulador da equipe (simulador-itau-pro.vercel.app): imóvel 23% + 3% e seguro de 0,054% ao mês; carro 18% + 3% e seguro de 0,056% ao mês. O grupo 40218 saiu do site. Para trocar, editar `categorias` em `src/config.ts`.
- **Parcela reduzida:** 50% no carro e 30% no imóvel, conforme as regras da loja. Confirmar se vale para os grupos atuais.
- **Comparativo com financiamento:** usa taxas supostas (1,9% ao mês para carro, 0,95% para imóvel). O site avisa que é hipótese. Trocar se a loja tiver taxas reais.
- **Publicação:** o site ainda não tem endereço. Falta escolher hospedagem e domínio.
- **Horário de atendimento:** o site diz 9h às 18h (documento de regras da loja). A configuração da IA do consórcio no CRM está de 9h às 19h, todos os dias. Confirmar qual vale.

## Endereço provisório

O site está no Vercel, ligado a este branch: cada envio atualiza a página. O `vercel.json` tem um `noindex` para o
Google não listar a versão provisória. **Tirar o `noindex` quando o site for para o endereço definitivo.**
