import orderModel from "../models/orderModel.js";
import userModel from '../models/userModel.js'
import Razorpay from "razorpay";
import crypto from "crypto";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});



// placing user order for frontend
const placeOrder = async (req,res) => {
    const frontend_url = "http://localhost:5174/";
    try {
        const { items, amount, address } = req.body;
        const newOrder = new orderModel({
           userId: req.body.userId,
           items,
           amount,
           address,
           payment: false,
           status: "Food Processing"
        });
        await newOrder.save();
        const options = {
            amount: amount * 100,
            currency: "INR",
             receipt: newOrder._id.toString()
        };
        const razorpayOrder = await razorpay.orders.create(options);
        newOrder.paymentInfo = {
             razorpayOrderId: razorpayOrder.id
        };

         await newOrder.save();

        res.json({
           success: true,
           order: razorpayOrder,
           key: process.env.RAZORPAY_KEY_ID
        });
    
    }
    

    catch(error){
        console.log(error);
        res.json({
            success:false,
            message:"Error placing order"
        });
    }
};
    
   
const verifyOrder = async (req, res) => {
    
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        // recreate signature
        const sign = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(sign.toString())
            .digest("hex");

        if (expectedSignature === razorpay_signature) {
            
            const updatedOrder = await orderModel.findOneAndUpdate(
                { "paymentInfo.razorpayOrderId": razorpay_order_id },
                {
                    payment: true,
                    status: "Food Processing",
                    "paymentInfo.razorpayPaymentId": razorpay_payment_id,
                    "paymentInfo.razorpaySignature": razorpay_signature
                },
                { new: true }
            );
            console.log(updatedOrder);

            await userModel.findByIdAndUpdate(updatedOrder.userId, {
               cartData: {}
            });
            console.log("Cart cleared");

            res.json({ success: true, message: "Payment verified" });

        } else {
            res.json({ success: false, message: "Invalid signature" });
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Verification error" });
    }
};

//user orders for frontend
const userOrders = async (req,res) => {
    try {
        const orders = await orderModel.find({userId:req.body.userId});
        res.json({success:true,data:orders})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

// listing orders for admin panel
const listOrders = async (req,res) => {
    try {
        const orders = await orderModel.find({});
        res.json({success:true,data:orders})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

// api for updating order status
const updateStatus = async (req,res) => {
    try {
        await orderModel.findByIdAndUpdate(req.body.orderId,{status:req.body.status})
        res.json({success:true,message:"Status Updated"})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

export { placeOrder, verifyOrder, userOrders,listOrders,updateStatus}