import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { api, setAccessToken } from "../api"
import "../style/HomePage.css"
import logo from '../assets/PixelNest.png'
import avatar from '../assets/hero.png'
import homeicon from "../assets/homeicon.png"
import saveicon from "../assets/saveicon.png"
import createicon from "../assets/createicon.png"
import usericon from "../assets/usericon.png"
import settingsicon from "../assets/settingsicon.png"

function HomePage({ isLogin, setIsLogin, user, setUser }) {

    const [selectedFruit, setSelectedFruit] = useState('mango');
    const [moreActionVisibility, setMoreActionVisibility] = useState(false);
    const navigate = useNavigate();

    const [activeCategoryButton, SetActiveCategoryButton] = useState("default");
    const [categories, setCategories] = useState(null);


    const GoToPostDetails = (post) => {
        navigate("/post", {
            state: {
                selectedPost: post
            }
        });
    }


    const fetchImagesByCategory = async (id) => {
        try {
            const response = await api.get(`/image/categories/${id}`);
            const data = response.data.data[0]
            console.log(data);
            SetActiveCategoryButton(data?._id);
            setFeed(data.images);
        } catch (error) {
            console.log(error.message);
        }
    }


    const getAllImages = async () => {
        try {
            const response = await api.get("/image/explore");
            SetActiveCategoryButton("default")
            setFeed(response.data.data);
        } catch (error) {
            console.log(error.message || "Error while getting feed");
        }
    }


    // ================================++++++++++++================
    const [feed, setFeed] = useState([]);
    const [id, setId] = useState(user?._id);


    useEffect(() => {

        const getCategories = async () => {
            const response = await api.get("http://localhost:3000/api/v1/image/categories");
            setCategories(response.data.data);
        }

        getCategories();
    }, [id])



    useEffect(() => {
        const getFeedForGuest = async () => {
            try {
                const response = await api.get("/image/explore");
                setFeed(response.data.data);
            } catch (error) {
                console.log(error.message || "Error while getting feed");
            }
        }

        getFeedForGuest();
    }, [id]);

    //===========================++++++++++++=============


    const MakeMoreActionVisible = () => {
        if (moreActionVisibility) {
            setMoreActionVisibility(false);
        } else {
            setMoreActionVisibility(true);
        }
    }
    const LogoutUser = async () => {

        try {
            await api.post("/user/logout");
            navigate("/guest");
            setAccessToken(null);
            setUser(null);
            setIsLogin(false);
        } catch (error) {
            console.log(error?.mesage || "Cannot logout")
        }
    }

    const SavePost = async () => {
        console.log("saved");
    }

    useEffect(() => {
        if (!isLogin) {
            navigate("/guest");
        } else {
            navigate("/");
        }
    }, [isLogin, navigate]);

    return (
        <div className="home-page">
            <section className="header-and-feed-section">
                <section className="home-header-section">
                    <div className="home-header-content">
                        <div className="logo">
                            <img id="logo" src={logo}></img>
                        </div>
                        <div className="search">
                            <input type="search" placeholder="Search for images...."></input>
                        </div>
                        <div className="login-user">
                            <img id="login-user-avatar" src={user?.avatar || avatar} />
                            <button onClick={MakeMoreActionVisible}>⌄</button>
                        </div>
                        {
                            moreActionVisibility &&
                            (
                                <div className="more-action">
                                    <div className="more-action-profile">
                                        <img id="user-avatar" src={user?.avatar || avatar} />
                                        <p id="user-name">{user?.userName}</p>
                                        <p id="user-email">{user?.email}</p>
                                    </div>
                                    <button id="log-out" onClick={LogoutUser}>Log Out</button>
                                </div>
                            )
                        }
                    </div>
                </section>
                <section className="guest-feed-section">


                    {/* <!-- Category filters --> */}
                    <div className="guest-feed-categories">
                        {
                            (activeCategoryButton === "default") ?
                                (
                                    <button className="category-btn active">All</button>
                                ) :
                                (
                                    <button className="category-btn" onClick={getAllImages}>All</button>
                                )
                        }

                        {
                            categories?.map((category) => {
                                if (activeCategoryButton === category?._id) {
                                    return (
                                        <button className="category-btn active" key={category._id}>{category.name}</button>
                                    )
                                }
                                return (
                                    <button
                                        className="category-btn"
                                        key={category._id}
                                        onClick={() => fetchImagesByCategory(category._id)}>{category.name}
                                    </button>
                                );
                            })
                        }
                    </div>

                    {/* <!-- Image feed --> */}
                    <div className="guest-feed-grid">
                        {
                            feed.map((post) => {
                                return (
                                    <div className="guest-feed-card" key={post._id} onClick={() => GoToPostDetails(post)}>
                                        <img src={post.imageUrl} />
                                        <div className="post-details">
                                            <p id="post-name">{post.title}</p>
                                        </div>
                                        <div className="save-post-onClick" onClick={SavePost} >
                                            <img src={saveicon}></img>
                                        </div>
                                        <div className="post-owner">
                                            <img src={post.owner.avatar || avatar} />
                                            <p>{post.owner.fullName}</p>
                                        </div>
                                    </div>
                                );
                            })
                        }

                    </div>

                </section>
            </section>
            <section className="menu-section">
                <div className="menu-contents">
                    <div className="home-content">
                        <img id="home-icon" src={homeicon} />
                        <button>Home</button>
                    </div>
                    <div className="create-content">
                        <img id="create-icon" src={createicon} />
                        <button>Create</button>
                    </div>
                    <div className="save-content">
                        <img id="save-icon" src={saveicon} />
                        <button>Saved</button>
                    </div>
                    <div className="profile-content">
                        <img id="profile-icon" src={usericon} />
                        <button>Profile</button>
                    </div>
                    <div className="setting-content">
                        <img id="setting-icon" src={settingsicon} />
                        <button>Setting</button>
                    </div>
                </div>
            </section>
        </div>
    );
}


export default HomePage;