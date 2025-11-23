const Order = require('../models/orderModel')
const Restaurant = require('../models/restaurantModel')
const menuItem = require('../models/menuItemModel')
const MenuItem = require('../models/menuItemModel')

async function getOrders(req,res){
    try{
        const restaurantId = req.params.restaurantId
        const restaurant = await Restaurant.findById(restaurantId)
        if(!restaurant){
            return res.status(404).json({
                status : 'fail',
                message : 'This restaurant could not be found'
            })
        }

        if(restaurant.owner.toString() !== req.user?._id.toString() && req.user?.role !== 'admin'){
            return res.status(403).json({
                status : 'fail',
                message : 'You do not have permission to perform this action'
            })
        }

        const orders = await Order.find({restaurant : restaurantId}).populate({
            path : 'user',
            select : 'name email'
        }).populate('menuItems')

        if(!orders.length){
            return res.status(200).json({
                status : 'success',
                message : 'No orders found for this restaurant',
                results : 0,
                orders : []
            })
        }

        res.status(200).json({
            status : 'success',
            results : orders.length,
            orders
        })

        

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

async function updateOrder(req,res){
    try{
        const orderId = req.params.orderId
        const order = await Order.findById(orderId)

        if(!order){
            return res.status(404).json({
                status : 'fail',
                message : 'Order could not be found'
            })
        }
        const restaurantId = req.params.restaurantId
        const restaurant = await Restaurant.findById(restaurantId).populate('owner','_id')
        if(!restaurant){
            return res.status(404).json({
                status:'fail',
                message : 'Restaurant could not be found'
            })
        }
        if(order.restaurant.toString() !== restaurantId){
            return res.status(400).json({
                status : 'fail',
                message : 'The order does not belong to the specified restaurant'

            })
        }

       if(restaurant.owner._id.toString() !== req.user._id.toString() && req.user?.role !== 'admin') {
        return res.status(403).json({
            status : 'fail',
            message : 'You do not have permission to perform this action'
        })
       }


       const updatedOrder = await Order.findByIdAndUpdate(
        orderId,
        {$set : req.body},
        {
            new : true,
            runValidators : true
        }
       )

       res.status(200).json({
        status : 'success',
        updatedOrder
       })



    }catch(err){
        res.status(500).json({
            status:'fail',
            message : err.message
        })

    }

}
async function deleteOrder(req,res){
    try{
        // /restaurant/:restaurantId/orders/:orderId

        const orderId = req.params.orderId
        const order = await Order.findById(orderId)
        if(!order){
            return res.status(404).json({
                status : 'fail',
                message : 'order could not be found'
            })
        }
        const restaurantId = req.params.restaurantId
        const restaurant = await Restaurant.findById(restaurantId).populate('owner', '_id')

        if(!restaurant){
            return res.status(404).json({
                status : 'fail',
                message : 'Restaurant could not be found '
            })
        }
        if(order.restaurant.toString() !== restaurantId){
            return res.status(400).json({
                status : 'fail',
                message : 'This order does not belong to the specified restaurant'
            })
        }

        // const menuitem = await MenuItem.findById()

        if(restaurant.owner._id.toString() !== req.user?._id && req.user?.role !== 'admin'){
            return res.status(403).json({
                status : 'fail',
                message : 'You do not have permission to perform this action'
            })

        }

        // order.isDeleted = true;
        // order.deletedAt = new Date()

        order.status = 'canceled'
         order.canceledAt = new Date()
        await order.save()

        // const deletedOrder = await Order.findByIdAndDelete(orderId)

        res.status(200).json({
            status : 'success',
            message : 'Order was successfully deleted',
            
        })

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })
        
    }
}

async function createOrder(req,res){
    try{
       const {items,totalPrice,status,user} = req.body

      

       const restaurantId = req.params.restaurantId

       const restaurant = await Restaurant.findById(restaurantId)
       if(!restaurant){
        return res.status(404).json({
            status : 'fail',
            message : 'Restaurant could not be found'
        })
       }

       for(const item of items) {
        const menu = await MenuItem.findById(item.menuItem)

        if(!menu){
            return res.status(404).json({
                status : 'fail',
                message : `The menu item with id ${item.menuitem} could not be found`
            })
        }


        if(menu.restaurant.toString() !== restaurantId) {
            return res.status(400).json({
                status : 'fail',
                message : 'The menu item does not belong to the specified restaurant'
            })
        }



       }
      

       if(user.toString() !== req.user?._id.toString()) {
        return res.status(403).json({
            status : 'fail',
            message : 'You do not have permission to perform this action'
        })
       }

       const order = await Order.create({
        items,
        totalPrice,
        status,
        user : req.user._id,
        restaurant : restaurantId
       })

       res.status(201).json({
        status : 'success',
        order
       })


    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

async function getmyOrders (req,res){
    try{

        if(req.user.role !== 'user'){
            return res.status(403).json({
                status : 'fail',
                message : 'You do not have permission to perform this action'
            })
        }


        const order = await Order.find({user : req.user._id})
                        .populate('restaurant','name')
                        .populate('items.menuItem','name price image description' )

        res.status(200).json({
            status : 'success',
            order
        })

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

async function cancelOrder(req,res){
    try{
        const orderId = req.params.orderId
        const order = await Order.findById(orderId)
        if(!order){
            return res.status(404).json({
                status : 'fail',
                message : 'Order could not be found'
            })
        }

        if(order.status === 'canceled'){
            return res.status(400).json({
                status : 'fail',
                message : 'Your order has already been cancelled'
            })
        }
        if(order.status !== 'pending'){
            return res.status(400).json({
                status : 'fail',
                message : 'Order cannot be deleted at its current stage'
            })
        }

        if(order.user.toString() !== req.user?._id.toString()){
            return res.status(403).json({
                status : 'fail',
                message : 'You do not have permission to perform this action'
            })
        }



        // order.isDeleted = true;
        // order.deletedAt = new Date()

        order.status = 'canceled'
        order.canceledAt = new Date()

        await order.save()

        res.status(200).json({
            status : 'success',
            message : 'Your order was successfully cancelled'
        })

        

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}


module.exports = {getOrders,deleteOrder,updateOrder,createOrder,getmyOrders}
