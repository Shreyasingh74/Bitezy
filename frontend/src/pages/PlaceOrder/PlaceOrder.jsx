import React, { useContext, useState,useEffect } from 'react'
import './PlaceOrder.css'
import { StoreContext } from '../../context/StoreContext'
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const PlaceOrder = () => {

  const { getTotalCartAmount,food_list,cartItems,setCartItems,url,token } = useContext(StoreContext);

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    area: "",
    pincode: "",
    phone: ""
  });
  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;

    setData((prev) => ({
        ...prev,
        [name]: value
    }));
  };
  const placeOrder = async (event) => {
    event.preventDefault();
    let orderItems = [];
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        let itemInfo = food_list.find((product) => product._id === item);
        itemInfo = { ...itemInfo };
        itemInfo["quantity"] = cartItems[item];
        orderItems.push(itemInfo);
      }
    }
    let orderData = {
      address: data,
      items: orderItems,
      amount: getTotalCartAmount() + 15
    };
    console.log(orderData.items);
    console.log(orderData.items.length);
    const response = await axios.post(
      url + "/api/order/place",
      orderData,
      {
        headers: {
            token
        }
      }
    );
    if (response.data.success) {
      const { order, key } = response.data;
      const options = {
        key: key,
        amount: order.amount,
        currency: order.currency,
        name: "Food Delivery",
        description: "Order Payment",
        order_id: order.id,

        handler: async function (response) {
            const verifyResponse = await axios.post(url + "/api/order/verify",response,
              {
                headers: {
                   token
                }
              }
            );

            if (verifyResponse.data.success) {

              setCartItems({});

              localStorage.removeItem("cartItems");

              alert("Payment Successful");

              navigate("/myorders");
            } else {
              alert("Payment Verification Failed");
            }
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    }
    else {
      alert("Error");
    }
  }

  const navigate = useNavigate();

  useEffect(()=>{
      if (!token) {
        navigate('/cart')
      }
      else if(getTotalCartAmount()===0){
          navigate('/cart')
      }
  },[token])
  return (
    <form className='place-order' onSubmit={placeOrder}>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input
            type="text"
            name="firstName"
            value={data.firstName}
            onChange={onChangeHandler}
            placeholder="First name"
          />
          <input
            type="text"
            name="lastName"
            value={data.lastName}
            onChange={onChangeHandler}
            placeholder="Last name"
          />
        </div>
        <input
          type="text"
          name="email"
          value={data.email}
          onChange={onChangeHandler}
          placeholder="Email address"
        />
        <input
          type="text"
          name="street"
          value={data.street}
          onChange={onChangeHandler}
          placeholder="Street"
        />
        <div className="multi-fields">
          <input
            type="text"
            name="area"
            value={data.area}
            onChange={onChangeHandler}
            placeholder="Area/Locality"
          />
          <input
            type="text"
            name="pincode"
            value={data.pincode}
            onChange={onChangeHandler}
            placeholder="Pin code"
          />
        </div>
        <div className="multi-fields">
          <input
            type="text"
            name="phone"
            value={data.phone}
            onChange={onChangeHandler}
            placeholder="Phone number"
          />

        </div>
      </div>
      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Total</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotal</p>
              <p>Rs.{getTotalCartAmount()}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>Rs.{getTotalCartAmount() === 0 ? 0 : 15}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>Rs.{getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 15}</b>
            </div>
          </div>
          <button>PROCEED TO PAYMENT</button>
        </div>
      </div>
    </form>
  )
}

export default PlaceOrder
