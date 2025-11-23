const MenuItem = require('../models/menuItemModel')
const Restaurant = require('../models/restaurantModel')
async function createMenuitem(req,res){
    try{
        const {name,price,category,description,image} = req.body

        const restaurantId = req.params.restaurantId

        if(req.user.role !== 'owner' && req.user.role !== 'admin'){
            return res.status(403).json({
                status : 'fail',
                message : 'You do not have permission to perform this action'
            })
        }

    

        //verifying if the restaurant exists
        const selectedRestaurant =  await Restaurant.findById(restaurantId)
        if(!selectedRestaurant){
            return res.status(404).json({
                status : 'fail',
                message : 'The restaurant could not be found'
            })
        }

     
        if(selectedRestaurant.owner.toString() !== req.user._id.toString()  && req.user.role !== 'admin'){
            return res.status(403).json({
                status : 'fail',
                message : 'You cannot add menu items to this restaurant because you do not own it'
            })
        }

        const menuitem = await MenuItem.create({
            name,
            price,
            restaurant : restaurantId,
            category,
            description,
            image

        })

        res.status(201).json({
            status : 'success',
            menuitem
        })

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })

    }
}

// async function getAllmenuitems(req,res){
//     try{
//         const restaurantId = req.params.restaurantId

//         if(req.user.role === 'owner'){
//            const ownedRestaurant =  await Restaurant.findOne({_id : restaurantId,owner : req.user._id})
//            if(!ownedRestaurant){
//             return res.status(400).json({
//                 status : 'fail',
//                 message : 'This restaurant does not exist or you cannot view menu items because you dont own it'
//             })
//            }
//         }
    

//         const menuitems = await MenuItem.find({restaurant : restaurantId})

//         res.status(200).json({
//             status : 'success',
//             menuitems
//         })

//     }catch(err){
//         res.status(500).json({
//             status:'fail',
//             message : err.message
//         })

//     }
// }

async function getAllmenuitems(req,res){
    try{
        const restaurantId = req.params.restaurantId
        console.log(restaurantId,'restaurant id')
        console.log(req.user.role,'user role')

        if(req.user.role === 'owner'){
            const ownedRestaurant = await Restaurant.findOne({_id : restaurantId,owner : req.user._id})
            console.log(ownedRestaurant,'owned restaurant')
            if(!ownedRestaurant){
                return res.status(404).json({
                    status : 'fail',
                    message : 'This restaurant does not exist or you cannot view the menu items because you do not own it'
                })
            }


        }

        const menuitems = await MenuItem.find({restaurant : restaurantId})

        res.status(200).json({
            status : 'success',
            results : menuitems.length,
            menuitems
        })

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
        })
    }
}

async function updateMenuitem(req,res){
    try{

        const menuitemId = req.params.menuitemId

        const menuitem = await MenuItem.findById(menuitemId)

        if(!menuitem){
            return res.status(404).json({
                status : 'fail',
                message : 'Menu item not found'
            })
        }

        const restaurant = await Restaurant.findById(menuitem.restaurant)

        if(restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin'){
            

            return res.status(403).json({
                status : 'fail',
                message : 'You do not have permission to perform this action'
            })

        }

        const updatedmenuitem = await MenuItem.findByIdAndUpdate(
            menuitemId,
            {$set : req.body},
            {
                new : true,
                runValidators : true
            }
        )

        res.status(200).json({
            status : 'success',
            updatedmenuitem
        })



    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
            
        })

    }
}

async function deleteMenuitem(req,res){
    try{
        const menuitemId = req.params.menuitemId
        
        const menuitem = await MenuItem.findById(menuitemId)

        if(!menuitem){
            return res.status(404).json({
                status : 'fail',
                message : 'menuitem was not found'
            })
        }

        const restaurant = await Restaurant.findById(menuitem.restaurant)
       

        if(restaurant.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin'){
            return res.status(403).json({
                status : 'fail',
                message : 'You do not have permission to perform this action'
            })
        }

        await MenuItem.findByIdAndDelete(menuitemId)

        res.status(200).json({
            status : 'success',
            message : 'Menu item deleted successfully'
        })

    }catch(err){
        res.status(500).json({
            status : 'fail',
            message : err.message
            
        })

    }


}

module.exports = {createMenuitem,getAllmenuitems,updateMenuitem,deleteMenuitem}




