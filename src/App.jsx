import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Navbar from './components/Navbar'
import Manager from './components/Manager'
import Footer from './components/Footer'
//hgh
function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <div className='fixed top-0 w-full'>
<Navbar/>
    </div>
   
   <div className="min-h-[85vh]">
    <Manager/>
   </div>
   <div className='fixed bottom-0 w-full'>
      <Footer/>
   </div>
 
    </>
  )
}

export default App
