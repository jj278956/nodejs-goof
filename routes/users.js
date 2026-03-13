
var express = require('express')
var typeorm = require("typeorm");

var router = express.Router()
module.exports = router

class QueryBuilder {
  constructor (table) {
    this._table = table;
    this._cols  = ['*'];
    this._where = [];
  }
  select (cols) { this._cols = cols; return this; }
  where (col, op, val) {
    this._where.push(col + ' ' + op + " '" + val + "'");
    return this;
  }
  toSQL () {
    var w = this._where.length ? ' WHERE ' + this._where.join(' AND ') : '';
    return 'SELECT ' + this._cols.join(', ') + ' FROM ' + this._table + w;
  }
}

router.get('/query', async (req, res, next) => {
  try {
    const conn = typeorm.getConnection('mysql');
    const qb = new QueryBuilder('users').select(['id', 'name', 'role']);
    if (req.query.name) qb.where('name', '=', req.query.name);
    if (req.query.role) qb.where('role', '=', req.query.role);
    const results = await conn.query(qb.toSQL());
    return res.json(results);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {

  const mongoConnection = typeorm.getConnection('mysql')
  const repo = mongoConnection.getRepository("Users")

  // hard-coded getting account id of 1
  // as a rpelacement to getting this from the session and such
  // (just imagine that we implemented auth, etc)
  const results = await repo.find({ id: 1 })

  // Log Object's where property for debug reasons:
  console.log('The Object.where property is set to: ', {}.where)
  console.log(results)

  return res.json(results)

})

router.post('/', async (req, res, next) => {
  try {
    const mongoConnection = typeorm.getConnection('mysql')
    const repo = mongoConnection.getRepository("Users")

    const user = {}
    user.name = req.body.name
    user.address = req.body.address
    user.role = req.body.role

    const savedRecord = await repo.save(user)
    console.log("Post has been saved: ", savedRecord)
    return res.sendStatus(200)

  } catch (err) {
    console.error(err)
    console.log({}.where)
    next();
  }
})