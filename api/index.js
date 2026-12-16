// API da Loja React - JSON Server rodando como função da Vercel
const jsonServer = require('json-server')
const fs = require('fs')
const os = require('os')
const path = require('path')

// 1) Lê os dados originais do db.json
const dadosIniciais = require('../db.json')

// 2) Na Vercel só a pasta temporária aceita gravação.
//    Copiamos o db.json para lá, para o POST, PUT e DELETE funcionarem.
const arquivo = path.join(os.tmpdir(), 'db.json')
if (!fs.existsSync(arquivo)) {
  fs.writeFileSync(arquivo, JSON.stringify(dadosIniciais, null, 2))
}

const server = jsonServer.create()
const router = jsonServer.router(arquivo)
const middlewares = jsonServer.defaults() // inclui o CORS (libera o acesso do site)

server.use(middlewares)

// 3) Proteção da lista de usuários:
//    só permite GET com login E senha (usado na tela de login).
//    Assim ninguém consegue ver todas as senhas abrindo /usuarios.
server.use((req, res, next) => {
  if (req.path.startsWith('/usuarios')) {
    if (req.method !== 'GET' || !req.query.login || !req.query.senha) {
      return res.status(403).json({ erro: 'Acesso negado' })
    }
  }
  next()
})

server.use(router)

// 4) Para testar no computador: npm start
if (require.main === module) {
  server.listen(3001, () => console.log('API rodando em http://localhost:3001'))
}

// 5) A Vercel usa este export
module.exports = server
