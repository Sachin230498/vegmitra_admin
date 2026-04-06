import { useState, useEffect } from "react";
import { Login } from "./components/Login";
import { Dashboard } from "./components/Dashboard";
import { ThemeProvider } from "./components/ThemeProvider";
import { Toaster } from "./components/ui/toaster";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mobileNumber, setMobileNumber] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const mobile = localStorage.getItem("mobile");

    if (token) {
      setIsLoggedIn(true);
      setMobileNumber(mobile || "");
    }
  }, []);

  const handleLogin = (mobile) => {
    setMobileNumber(mobile);
    setIsLoggedIn(true);
    localStorage.setItem("mobile", mobile);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setMobileNumber("");
    localStorage.removeItem("token");
    localStorage.removeItem("mobile");
  };

  return (
    <ThemeProvider>
      <Toaster />

      <div className="min-h-screen bg-gray-50">
        {isLoggedIn ? (
          <Dashboard mobileNumber={mobileNumber} onLogout={handleLogout} />
        ) : (
          <Login onLogin={handleLogin} />
        )}
      </div>
    </ThemeProvider>
  );
}




