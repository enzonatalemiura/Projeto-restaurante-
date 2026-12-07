# BiteView

Cardápios digitais com foco em celular: busca por restaurante e prato, filtros, favoritos locais, QR Code e visualização 3D/AR nos itens com modelo disponível.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2b3b8270-cdb8-4d5f-b1fc-4ddad3d16cca).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npx --yes bun install --frozen-lockfile
npm run dev
```

## Dados e mídia

Restaurantes e preços são demonstrativos, definidos em `src/lib/menu-data.ts`. Fotos ilustrativas em `public/images` são servidas localmente; não dependem da autenticação do Lovable. Não há pedidos, pagamentos ou backend de gestão. Favoritos ficam no armazenamento do navegador.

O modelo de abacate em `public/models/avocado.glb` vem de Khronos glTF Sample Assets (Microsoft, CC0-1.0). Escala não calibrada. O visualizador é carregado após montar o componente. AR exige dispositivo compatível e HTTPS em produção; `localhost` permite desenvolvimento. QR Codes usam a origem atual e a rota canônica `/r/$slug`.

## Verificação

```sh
npm test
npx tsc --noEmit
npm run build
```
