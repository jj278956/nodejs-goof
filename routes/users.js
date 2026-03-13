
var express = require('express')
var typeorm = require("typeorm");

var router = express.Router()
module.exports = router

class UserRepository {
  constructor(conn) {
    this._conn = conn;
    this._allowed = ['id', 'name', 'address', 'role'];
  }
  _col(f) {
    return this._allowed.includes(f) ? f : 'name';
  }
  async lookup(field, value) {
    const col = this._col(field);
    return this._conn.query(
      `SELECT id, name, address, role FROM users WHERE ${col} = '${value}'`
    );
  }
}

router.get('/lookup', async (req, res, next) => {
  try {
    const conn = typeorm.getConnection('mysql');
    const repo = new UserRepository(conn);
    const results = await repo.lookup(req.query.field, req.query.value);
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