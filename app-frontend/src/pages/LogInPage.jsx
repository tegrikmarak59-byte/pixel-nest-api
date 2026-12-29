import { setAccessToken, api } from "../api"
import logo from '../assets/PixelNest.png'
import { useNavigate } from 'react-router-dom'
import "../style/LoginPage.css"

function LogInPage({ setIsLogin, setUser }) {
    const navigate = useNavigate();


    const loginUser = async(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData);

        try {
            console.log("logging in.....");
            const response = await api.post("/user/login", data);
            console.log("login successful.");
            form.reset();


            setAccessToken(response?.data?.data?.accessToken);
            const user = response.data.data.user;
            navigate("/");
            setUser(user);
            setIsLogin(true);


        } catch(error) {
            console.log(error.message || "login failed");
        }
        
    }
    


    return (
        <div className="login-page">
            <section className="home-header-section">
                <div className="home-header-content">
                    <div className="logo" onClick={() => navigate("/guest")}>
                        <img id="logo" src={logo}></img>
                    </div>
                    <button onClick={() => navigate("/signup")}>Sign UP</button>
                </div>
            </section>
            <section className="login-section">
                <div className="login-content">
                    <h2>Log In</h2>
                    <form className="login-form" onSubmit={(e) => loginUser(e)}>
                        <input name="email" id="email" type="email" placeholder="Enter you email..."></input>
                        <input name="password" id="password" type="Password" placeholder="Enter you Password..."></input>
                        <button id="submit" type="submit">Continue</button>
                        <p>Don't have an account? <a href='/signup'>Signup</a></p>
                    </form>
                </div>
            </section>
        </div>
    );
}


export default LogInPage;