import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import AuthLayout from "./layouts/AuthLayout";
import AdminLayout from "./layouts/AdminLayout";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import MyBookings from "./pages/MyBookings";
import { useAuth } from "./context/AuthContext";

const App = () => {

    const { loading } = useAuth();

  // jsut trying to do authentication restoration
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Checking authentication...
      </div>
    );
  }


  return (

    
    <Routes>
      {/* Routes without Navbar */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Register />} />
      </Route>

      {/* Routes with Navbar */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/mybookings" element={<MyBookings/>} />
      </Route>

      {/* Admin Route */}
      

      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<Admin />} />
      </Route>

    </Routes>

    

    
  );
};

export default App;