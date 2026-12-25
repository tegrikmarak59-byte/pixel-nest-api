import { useState, useRef, useEffect } from 'react'
import '../styles/HomePage.css'
import { api, setAccessToken } from '../api.js';
import { useNavigate } from 'react-router-dom';
import defaultAvatar from '../assets/default-avatar.png';

function RegisterForm({ registerFormVisiblity, setRegisterFormVisiblity }) {

    const userDetails = useRef({
        userName: '',
        fullName: '',
        email: '',
        password: ''
    });

    const HandleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/user/register', userDetails.current);
            if (response.data.success) {
                console.log("Registration successful");
            }
        } catch (error) {
            console.log(error.message);
        } finally {
            setRegisterFormVisiblity(false);
        }
    }

    return (
        <div className={registerFormVisiblity ? `registeration-div-visible` : `registeration-div-hidden`}>
            <form className='register-form' id='registration-form'>
                <h2 className='form-text'>Create Account</h2>
                <div>
                    <input
                        className='form-input'
                        name='name'
                        id='name'
                        type='text'
                        placeholder='Enter your name'
                        onChange={e => userDetails.current.userName = e.target.value?.trim()}>
                    </input>
                </div>
                <div>
                    <input
                        className='form-input'
                        name='fullname'
                        id='fullname'
                        type='text'
                        placeholder='Enter your  fullname'
                        onChange={e => userDetails.current.fullName = e.target.value?.trim()}>
                    </input>
                </div>
                <div>
                    <input
                        className='form-input'
                        name='email'
                        id='email'
                        type='email'
                        placeholder='Enter your email'
                        onChange={e => userDetails.current.email = e.target.value?.trim()}></input>
                </div>
                <div>
                    <input
                        className='form-input'
                        name='password'
                        id='password'
                        type='password'
                        placeholder='Enetr your password'
                        onChange={e => userDetails.current.password = e.target.value?.trim()}>
                    </input>
                </div>
                <button
                    id='create-account-button'
                    onClick={HandleSubmit}>
                    Cretae Account
                </button>
            </form>
        </div>
    );
}

function LoginForm({ setLoginUser, setLogin, loginFormVisiblity, setLoginFormVisiblity }) {

    const userDetails = useRef({
        email: '',
        password: ''
    });

    const HandleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/user/login', userDetails.current);
            if (response.data?.data?.accessToken) {
                setAccessToken(response.data?.data?.accessToken);
                const user = {
                    id: response.data?.data?.user?._id,
                    name: response.data?.data?.user?.userName,
                    avatar: response.data?.data?.user?.avatar || null,
                    email: response.data?.data?.user?.email
                };
                setLoginUser(user);
                setLogin(true);
                console.log("Login Sucessful");
            }
        } catch (error) {
            console.log(`Login failed: ${error.message}`);
        } finally {
            setLoginFormVisiblity(false);
        }
    }

    return (
        <div className={loginFormVisiblity ? `registeration-div-visible` : `registeration-div-hidden`}>
            <form className='register-form' id='registration-form'>
                <h2 className='form-text'>Login</h2>
                <div>
                    <input
                        className='form-input'
                        name='email'
                        id='email'
                        type='email'
                        placeholder='Enter your email'
                        onChange={e => userDetails.current.email = e.target.value?.trim()}></input>
                </div>
                <div>
                    <input
                        className='form-input'
                        name='password'
                        id='password'
                        type='password'
                        placeholder='Enetr your password'
                        onChange={e => userDetails.current.password = e.target.value?.trim()}>
                    </input>
                </div>
                <button
                    id='create-account-button'
                    onClick={HandleSubmit}>
                    Login
                </button>
            </form>
        </div>
    );
}


function Header({ login, setLogin, setLoginUser, loginUser, fetchFeed, setRegisterFormVisiblity, setLoginFormVisiblity }) {
    const navigate = useNavigate();
    const handleReisterClick = () => {
        setRegisterFormVisiblity(true);
    }
    const handleLoginClick = () => {
        setLoginFormVisiblity(true);
    }
    return (
        <div className='header'>
            {
                login ?
                    (<div className='user-profile'>
                        <div className='avatar-name'>
                            <img
                                className='avatar'
                                src={loginUser.avatar || defaultAvatar}
                                onClick={() => navigate('/dashboard')}>
                            </img>
                            <p>{loginUser.name}</p>
                        </div>
                        <button className='home-logout-button' onClick={async () => {
                            await api.post('/user/logout');
                            setLogin(false);
                            setLoginUser(null);
                        }}>Logout</button>
                    </div>) :
                    (<div className='auth-buttons'>
                        <button id='register' onClick={handleReisterClick}>Join</button>
                        <button id='login' onClick={handleLoginClick}>Login</button>
                    </div>)
            }
            <button id='explore' onClick={fetchFeed}>Refresh</button>
        </div>
    );
}


function Explore({ feed, loading }) {

    const navigate = useNavigate();
    const HandleClick = (post) => {
        navigate('/post', {
            state: post,
        });
    }
    if (loading === 'feedLoaded') {
        console.log("loaded");
        return (
            <div className='explore-section'>
                {
                    feed.map((post) => {
                        return (
                            <div className='post-card' key={post._id} onClick={() => { HandleClick(post) }}>
                                <div className='post-image'>
                                    <img src={post.imageUrl} />
                                </div>
                                <div post='post-details' className='post-details'>
                                    <img src={post.owner.avatar || defaultAvatar} alt="User avatar" />
                                    <p>{post.title}</p>
                                </div>
                            </div>
                        );
                    })
                }
            </div>
        );
    } else if(loading === 'feedLoading') {
        console.log("loading");
        return (
            <h1 id='loading'>Loading...</h1>
        );
    } else {
        console.log("loading failed");
        return (
            <h1 class='loading'>Check Your Internet Connection</h1>
        );
    }
}

function HomePage({ login, loginUser, setLoginUser, setLogin, fetchFeed, feed, loading }) {
    const [registerFormVisiblity, setRegisterFormVisiblity] = useState(false);
    const [loginFormVisiblity, setLoginFormVisiblity] = useState(false);


    return (
        <div className='app'>
            <RegisterForm
                registerFormVisiblity={registerFormVisiblity}
                setRegisterFormVisiblity={setRegisterFormVisiblity} />
            <LoginForm
                login={login}
                loginUser={loginUser}
                setLoginUser={setLoginUser}
                setLogin={setLogin}
                loginFormVisiblity={loginFormVisiblity}
                setLoginFormVisiblity={setLoginFormVisiblity}
            />
            <Header
                login={login}
                setLogin={setLogin}
                setLoginUser={setLoginUser}
                loginUser={loginUser}
                registerFormVisiblity={registerFormVisiblity}
                fetchFeed={fetchFeed}
                setRegisterFormVisiblity={setRegisterFormVisiblity}
                setLoginFormVisiblity={setLoginFormVisiblity}
            />
            <Explore
                feed={feed}
                loading={loading}
            />
        </div>

    );
}

export default HomePage;
