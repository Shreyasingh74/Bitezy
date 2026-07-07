import React from 'react'
import './Navbar.css'
import { assets } from "../../assets/admin_assets/assets";

const Navbar = () => {
  return (
    <div className="navbar">
      <div className="logo-container">
        <img className="logo" src={assets.logo} alt="Logo" />
        <h2 className="admin-title">Admin Panel</h2>
      </div>

       <img className="profile" src={assets.profile_image} alt="Profile" />
    </div>
  )
}

export default Navbar
