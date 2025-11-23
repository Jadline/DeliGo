const express = require('express')
const protect = require('../middlewares/protect')

const {getAllRestaurants,
    createRestaurant,
    updateRestaurant,
    deleteRestaurant,
    getRestaurantsNear,
    getDistances} = require('../controllers/restaurantController')
const {createMenuitem,getAllmenuitems,updateMenuitem,deleteMenuitem} = require('../controllers/menuItemController')
const {getReviews,createReview,updateReview,deleteReview} = require('../controllers/reviewController')
const {getOrders,deleteOrder,updateOrder, createOrder} = require('../controllers/orderController')
const router = express.Router()

router.route('/')
    .get(protect,getAllRestaurants)
    .post(protect,createRestaurant)

router.route('/near')
      .get(getRestaurantsNear)

router.route('/distances')
      .get(getDistances)


router.route('/:id')
     .patch(protect,updateRestaurant)
     .delete(protect,deleteRestaurant)

router.route('/:restaurantId/menuitems')
    .get(protect,getAllmenuitems)
    .post(protect,createMenuitem)

router.route('/:restaurantId/menuitems/:menuitemId')
    .patch(protect,updateMenuitem)
    .delete(protect,deleteMenuitem)
router.route('/:restaurantId/reviews')
    .get(protect,getReviews)
    .post(protect,createReview)
router.route('/:restaurantId/reviews/:reviewId')
    .patch(protect,updateReview)
    .delete(protect,deleteReview)

router.route('/:restaurantId/orders')
    .get(protect, getOrders)
    .post(protect,createOrder)

router.route('/:restaurantId/orders/:orderId')
    .patch(protect, updateOrder)
    .delete(protect, deleteOrder)


module.exports = router