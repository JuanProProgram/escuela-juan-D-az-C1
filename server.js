const jsonServer = require('json-server');
const fs = require('fs');

const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

server.use(middlewares);
server.use(jsonServer.bodyParser);

// Intercepta cada POST a /alumnos y asigna el próximo ID entero consecutivo
server.post('/alumnos', (req, res, next) => {
  const db = JSON.parse(fs.readFileSync('./db.json', 'utf8'));
  const alumnos = db.alumnos || [];
  const ids = alumnos.map(a => parseInt(a.id)).filter(id => !isNaN(id));
  req.body.id = ids.length === 0 ? 1 : Math.max(...ids) + 1;
  next();
});

server.use(router);

server.listen(3000, () => {
  console.log('JSON Server corriendo en http://localhost:3000');
});
