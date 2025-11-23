const express = require('express')
const { getmyOrders } = require('../controllers/orderController')
const protect = require('../middlewares/protect')

const router = express.Router()

router.route('/')
    .get(protect,getmyOrders)


module.exports = router