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

- `site.whatsapp`: número que recebe as propostas (só dígitos, com 55).
- `site.administradora` e `site.empresa`: a administradora (Itaú) já está preenchida. Falta o CNPJ da 4F Motors; o rodapé mostra "A DEFINIR" enquanto estiver vazio.
- `categorias`: faixas de crédito, prazos e fatores de parcela. Carro e imóvel usam as tabelas de referência do Consórcio Itaú; moto e pesados não têm tabela e mostram "sai na simulação oficial". Referência não é oferta: o valor exato sai no portal do Itaú.
- `imagens`: imagem de reserva do topo, usada só quando o navegador não tem 3D (arquivos em `public/img`). Os pedidos de imagem estão em `docs/imagens.md`.

## Para onde vai a proposta

Ao enviar o formulário, a pessoa recebe um protocolo e um botão que abre o WhatsApp com o resumo pronto.
Se `VITE_LEAD_WEBHOOK` estiver definido (veja `.env.example`), a proposta também é enviada em JSON para essa URL.

O site não cobra nada: contrato e boleto são emitidos pela administradora.

## Cenas 3D

Ficam em `src/tresd` (Three.js) e só carregam quando chegam perto da tela.

- `palco.ts` + `modelos.ts`: o prato giratório do topo. O modelo muda com a categoria e com o valor da carta (`NIVEIS`).
- `grupo.ts`: o grupo como tabuleiro de cartas; cada contemplada fica de pé.
- `cena.ts`: luz, sombra e o laço de desenho, que para quando nada se mexe e baixa a qualidade em aparelho lento.

Com "reduzir movimento" ligado no sistema, as cenas ficam paradas. Sem WebGL, aparecem as imagens e as bolinhas.
