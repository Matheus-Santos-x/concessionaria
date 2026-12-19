# VORTO Seminovos (site de exemplo)

Site de demonstração de uma concessionária de seminovos. Carros, preços e condições são **exemplos**.

- Abertura com o nome gigante: a câmera entra pelo "O" (lente WebGL2 com distorção e desfoque de movimento).
- Destaque com o carro girando 360° pelo arraste, sobre foto de fundo com zoom lento.
- Textos que se escrevem com a rolagem, ofertas, marcas, estoque com página de cada carro, simulador de parcela, avaliação de troca e contato.

## Rodar

```bash
npm install
npm run dev
```

Build: `npm run build` (saída em `dist/`).

## Bibliotecas

React 19 + Vite, GSAP (ScrollTrigger), Lenis (rolagem suave), Motion (transição do card para a página do carro), lucide-react (ícones).
Three.js e gltf-transform só nas ferramentas de `tools/`, para gerar as imagens do giro a partir do modelo 3D (o site não carrega 3D).

## Gerar o giro do carro de destaque

Com `npx vite --port 5300` ligado: `node tools/gerar-glb.cjs <pasta-de-saída> 48`. O modelo compactado fica em `tools/modelos/`.

## Créditos das fotos reais (Wikimedia Commons)

- `porsche-911-1.webp`: Matti Blume, CC BY-SA 4.0, [fonte](https://commons.wikimedia.org/wiki/File:Porsche_911,_EMS_2024,_Essen_(P1032183).jpg)
- `porsche-911-2.webp`: Alexander-93, CC BY-SA 4.0, [fonte](https://commons.wikimedia.org/wiki/File:Porsche_992_Carrera_4_GTS_1X7A7209.jpg)
- `porsche-911-3.webp`: Matti Blume, CC BY-SA 4.0, [fonte](https://commons.wikimedia.org/wiki/File:Porsche_992,_GIMS_2019,_Le_Grand-Saconnex_(GIMS9990).jpg)
- `porsche-cayenne-1.webp`: Alexander Migl, CC BY-SA 4.0, [fonte](https://commons.wikimedia.org/wiki/File:Porsche_Cayenne_Coup%C3%A9_Turbo_S_E-Hybrid_at_IAA_2019_IMG_0254.jpg)
- `porsche-cayenne-2.webp`: Alexandre Prevot from Nancy, France, CC BY-SA 2.0, [fonte](https://commons.wikimedia.org/wiki/File:Porsche_Cayenne_E-Hybrid_Coup%C3%A9_(51825480247).jpg)
- `porsche-cayenne-3.webp`: Alexandre Prevot from Nancy, France, CC BY-SA 2.0, [fonte](https://commons.wikimedia.org/wiki/File:Porsche_Cayenne_E-Hybrid_Coup%C3%A9_(50452074771).jpg)
- `volkswagen-nivus-1.webp`: Just a Man, CC BY 4.0, [fonte](https://commons.wikimedia.org/wiki/File:2022_Volkswagen_Nivus_Highline_200_TSi_(front).jpg)
- `volkswagen-nivus-2.webp`: RL GNZLZ, CC BY-SA 2.0, [fonte](https://commons.wikimedia.org/wiki/File:2022_Volkswagen_Nivus_200_TSi_Highline.jpg)
- `hyundai-creta-1.webp`: Andra Febrian, CC BY-SA 4.0, [fonte](https://commons.wikimedia.org/wiki/File:2022_Hyundai_Creta_Prime_(Indonesia)_front_view.jpg)
- `hyundai-creta-2.webp`: RL GNZLZ, CC BY-SA 2.0, [fonte](https://commons.wikimedia.org/wiki/File:2022_Hyundai_Creta_1.6_Plus.jpg)
- `hyundai-creta-3.webp`: Chanokchon, CC BY-SA 4.0, [fonte](https://commons.wikimedia.org/wiki/File:2022_Hyundai_Creta_SEL_(Rear).jpg)

Fotos de fundo do destaque e do contato: geradas por IA para este projeto.
