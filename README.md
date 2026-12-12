# Site de consórcio

Site da 4F Motors como representante autorizada do Consórcio Itaú. Página única: simulador de referência, comparativo com financiamento e pedido de simulação oficial ou de contato.

```
npm install
npm run dev      # servidor local
npm run check    # tipos + testes
npm run build    # gera dist/
```

## Antes de publicar

Tudo que é do negócio está em `src/config.ts`:

- Verificar o recebimento pelo WhatsApp de consórcio e conferir o nome empresarial no rodapé. Os CNPJs da 4F Motors e da administradora estão configurados.
- `categorias`: faixas de crédito, prazos e fatores de parcela. Carro e imóvel usam as tabelas de referência do Consórcio Itaú; moto e pesados não têm tabela e mostram "sai na simulação oficial". Referência não é oferta: o valor exato sai no portal do Itaú.
- `imagens`: imagem do topo por categoria (arquivos em `public/img`). Os pedidos de imagem estão em `docs/imagens.md`.

## Para onde vai a proposta

Ao enviar o formulário, a pessoa recebe um protocolo e um botão que abre o WhatsApp com o resumo pronto.
Se `VITE_LEAD_WEBHOOK` estiver definido (veja `.env.example`), a proposta também é enviada em JSON para essa URL.

O site não cobra nada: contrato e boleto são emitidos pela administradora.
