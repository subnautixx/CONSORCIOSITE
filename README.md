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
- `site.administradora` e `site.empresa`: a administradora (Itaú) e o CNPJ da 4F Motors já estão preenchidos.
- `categorias`: faixas de crédito, prazos e fatores de parcela. Carro e imóvel usam as tabelas de referência do Consórcio Itaú; moto e pesados não têm tabela e mostram "sai na simulação oficial". Referência não é oferta: o valor exato sai no portal do Itaú.

## Para onde vai a proposta

Ao enviar o formulário, a pessoa recebe um protocolo e um botão que abre o WhatsApp com o resumo pronto.
Se `VITE_LEAD_WEBHOOK` estiver definido (veja `.env.example`), a proposta também é enviada em JSON para essa URL.

O site não cobra nada: contrato e boleto são emitidos pela administradora.

## A capa (3D)

Fica em `src/capa` (Three.js) e carrega depois que o texto e o simulador já funcionam.

- `galpao.ts`: cenário, câmera que segue a rolagem, gesto de puxar e qualidade que baixa em aparelho lento. Cada trecho da página com `data-cena` aponta para uma vista em `POSES`.
- `pano.ts` + `trabalhador.ts`: física do tecido, num processo separado para não travar a página.
- `grupo.ts`: as centenas de capas do grupo. A âmbar é sempre a da pessoa.
- `bens.ts`: qual bem aparece para cada categoria e valor de carta (com teste).
- `modelo.ts`: carrega os modelos de `src/assets/modelos` e põe a placa Mercosul. Para refazer um modelo, veja `scripts/modelos.mjs`.

Com "reduzir movimento" ligado, as cenas trocam sem animação. Sem WebGL, entram as imagens de `public/img/capa`.
Abrir o site com `#teste` no endereço congela o tempo: `avancar(segundos)` no console desenha a cena quadro a quadro.

Os modelos são CC BY 4.0: o crédito do rodapé é obrigatório.
