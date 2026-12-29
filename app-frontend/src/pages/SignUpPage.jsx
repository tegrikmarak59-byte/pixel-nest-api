import logo from '../assets/PixelNest.png'
import { useNavigate } from 'react-router-dom';
import "../style/SignUpPage.css"

function SignUpPage() {
    const navigate = useNavigate();

    return (
        <div className="signup-page">
            <section className="home-header-section">
                <div className="home-header-content">
                    <div className="logo" onClick={() => navigate("/guest")} >
                        <img id="logo" src={logo}></img>
                    </div>
                    <button onClick={() => navigate("/login")}>Log In</button>
                </div>
            </section>
            <section className="login-section">
                <div className="login-content">
                    <h2>Sign Up</h2>
                    <form className="login-form">
                        <input id="username" type="text" placeholder="Enter you username..."></input>
                        <input id="fullname" type="text" placeholder="Enter you fullname..."></input>
                        <input id="email" type="email" placeholder="Enter you email..."></input>
                        <input id="password" type="Password" placeholder="Enter you Password..."></input>
                        <button id="password" type="submit">Continue</button>
                        <p>Already have an account? <a href='/login'>Login</a></p>
                    </form>
                </div>
            </section>
        </div>
    );
}


export default SignUpPage;