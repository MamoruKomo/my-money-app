var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  // ログインしていたら /items、してなかったら /login へ
  if (req.session.userId) {
    return res.redirect('/items');
  }
  res.redirect('/login');
});

module.exports = router;