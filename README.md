# pmakt

🇧🇷 [Leia em português](README.pt-BR.md)

**pmakt** ("part market") is a marketplace for computer parts.

## The idea

In many marketplaces it becomes hard to find the product you want, as every
seller fills the offer with nonsense, sometimes making automated systems
believe its yet another new product, each more poorly tagged than the last.

The goal of this project is to show another way, with preconfigured products
where the seller has to admit to being one of many, and the buyer gets the
chance to offer a price they are willing to pay, something many marketplaces
hide. This system simplifies things for both the consumer and seller.

## Setup and run

```bash
git clone https://github.com/furinick/pmakt.git
cd pmakt
npm install
npm run db:init   # builds db/pmakt.db from db/schema.sql and db/seed.sql
npm start         # http://localhost:3000
```

`npm run db:init` deletes and recreates the database every time, so run it only
when you want to reset the data. Restart the server after running it.

Other scripts: `npm run dev` (restarts on file changes, uses nodemon) and
`npm run dev:fresh` (resets the database, then runs `dev`).

Requires Node.js 18 or newer (tested on Node 24). The only dependency that
needs care is `sqlite3`: if `npm install` warns that install scripts were
blocked, or you see `Could not locate the bindings file`, run
`npm install-scripts approve sqlite3` followed by `npm rebuild sqlite3`.
