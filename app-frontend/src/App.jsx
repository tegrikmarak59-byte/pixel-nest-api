import { useState } from 'react'
import { BrowserRouter, Routes, Route } from "react-router-dom"
import { api } from "./api"
import HomePage from "./pages/HomePage"
import GuestPage from "./pages/GuestPage"
import SignUpPage from "./pages/SignUpPage"
import LogInPage from "./pages/LogInPage"
import PostDetailsPage from "./pages/PostDetailsPage"
import { useEffect } from 'react'



function App() {

  const [isLogin, setIsLogin] = useState(false);
  const [user, setUser] = useState(null);


  useEffect(() => {
    const RefershToken = async () => {
      try {
        const res = await api.post("/user/refresh-token");
        setIsLogin(true);
        setUser(res?.data?.data?.user);
      } catch (error) {
        console.log(error?.message || "error");
      }
    }

    RefershToken();

  }, []);


  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<HomePage
            isLogin={isLogin}
            setIsLogin={setIsLogin}
            user={user}
            setUser={setUser} />

          }
        />
        <Route
          path="/guest"
          element={<GuestPage
            isLogin={isLogin}
            setIsLogin={setIsLogin} />

          }
        />

        <Route
          path="/signup"
          element={<SignUpPage
            isLogin={isLogin}
            setIsLogin={setIsLogin} />

          }
        />

        <Route
          path="/login"
          element={<LogInPage
            setIsLogin={setIsLogin}
            setUser={setUser} />

          }
        />

        <Route
          path="/post"
          element={<PostDetailsPage
            user={user}
            setUser={setUser}
            isLogin={isLogin}
            setIsLogin={setIsLogin} />

          }
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App
