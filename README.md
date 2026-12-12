# Site de consórcio

Página única: simulador, comparativo com financiamento e fluxo para fechar a cota ou pedir contato.

```
npm install
npm run dev      # servidor local
npm run check    # tipos + testes
npm run build    # gera dist/
```

## Antes de publicar

Tudo que é do negócio está em `src/config.ts`:

- `site.whatsapp`: número que recebe as propostas (só dígitos, com 55).
- `site.administradora` e `site.empresa`: razão social e CNPJ. O rodapé mostra "A DEFINIR" enquanto estiverem vazios.
- `categorias`: faixas de crédito, prazos e taxas. **Os valores atuais são ilustrativos**; troque pelos dos grupos reais.
- `imagens`: imagem do topo por categoria (arquivos em `public/img`). Os pedidos de imagem estão em `docs/imagens.md`.

## Para onde vai a proposta

Ao enviar o formulário, a pessoa recebe um protocolo e um botão que abre o WhatsApp com o resumo pronto.
Se `VITE_LEAD_WEBHOOK` estiver definido (veja `.env.example`), a proposta também é enviada em JSON para essa URL.

O site não cobra nada: contrato e boleto são emitidos pela administradora.
