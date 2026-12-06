# pmakt

🇬🇧 [Read in English](README.md)

**pmakt** ("part market") é um marketplace de peças para computadores.

## A ideia

Em muitos marketplaces é difícil encontrar o produto que você quer, porque cada
vendedor preenche o anúncio com abobrinha, ocasionalmente fazendo os sistemas
automáticos acreditarem que é mais um produto novo, cada um pior etiquetado que
o anterior.

O objetivo deste projeto é mostrar outro caminho, com produtos pré-cadastrados
onde o vendedor precisa admitir que é um entre muitos, e o comprador tem a
chance de oferecer o preço que está disposto a pagar, algo que muitos
marketplaces escondem. Este sistema simplifica as coisas para o consumidor e
para o vendedor.

## Instalação e execução

```bash
git clone https://github.com/furinick/pmakt.git
cd pmakt
npm install
npm run db:init   # cria db/pmakt.db a partir de db/schema.sql e db/seed.sql
npm start         # http://localhost:3000
```

Requer Node.js 18 ou mais novo (testado no Node 24). A única dependência que
exige cuidado é o `sqlite3`: se o `npm install` avisar que scripts de instalação
foram bloqueados, ou aparecer `Could not locate the bindings file`, rode
`npm install-scripts approve sqlite3` e depois `npm rebuild sqlite3`.

`npm run db:init` apaga e recria o banco a cada execução, então use apenas
quando quiser restaurar os dados. Reinicie o servidor depois de rodá-lo.

Outros scripts: `npm run dev` (reinicia ao salvar arquivos, usa nodemon) e
`npm run dev:fresh` (reseta o banco e depois roda `dev`).
