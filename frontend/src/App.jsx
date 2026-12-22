import React from 'react'
import { Outlet } from 'react-router-dom'
import API_BASE_URL from './config/api.js'
const App = () => {
  console.log(API_BASE_URL)
  return (
    <div>
      <Outlet/>
   
    </div>
  )
}

export default App
