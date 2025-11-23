const mongoose = require('mongoose')

const orderSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.ObjectId,
         ref: 'User',
          required: true
         },

    restaurant: { 
        type: mongoose.Schema.ObjectId, 
        ref: 'Restaurant', 
        required: true
     },

    items: [
        {
            menuItem: { 
                type: mongoose.Schema.ObjectId, 
                ref: 'MenuItem', 
                required: true
             },
            quantity: { type: Number, required: true }
        }
    ],
    totalPrice: { type: Number, required: true },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'delivered', 'canceled'],
        default: 'pending'
    },
    
    canceledAt : {
        type : Date,
        default : null
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});



const Order = mongoose.model('Order',orderSchema)

module.exports = Order;