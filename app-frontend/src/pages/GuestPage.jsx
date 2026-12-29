import { useEffect, useState } from "react";
import { useNavigate } from 'react-router';
import { api } from "../api"
import "../style/GuestPage.css"
import logo from '../assets/PixelNest.png';
import avatar from '..//assets/hero.png'


function GuestPage({ isLogin, setIsLogin }) {

    const [feed, setFeed] = useState([]);
    const [id, setId] = useState(12);

    const navigate = useNavigate();
    useEffect(() => {
        if (!isLogin) {
            navigate("/guest");
        } else {
            navigate("/");
        }
    }, [isLogin, navigate]);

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

    return (
        <div className="guest-page">
            <section className="guest-header-section">
                <div className="guest-header-content">
                    <div className="logo">
                        <img id="logo" src={logo}></img>
                    </div>
                    <div className="search">
                        <input type="search" placeholder="Search for images...."></input>
                    </div>
                    <div className="login" onClick={() => navigate("/login")}>
                        <button id="login-button">LogIn</button>
                    </div>
                </div>
            </section>


            <section className="guest-hero-section">
                <div className="guest-hero-content">
                    <h1 className="guest-hero-title">
                        Discover. Explore. Be Inspired.
                    </h1>

                    <p className="guest-hero-description">
                        Join PixelNest to save your favorite images,
                        follow creators and more.
                    </p>

                    <button className="guest-hero-signup-btn" onClick={() => navigate("/signup")}>
                        Sign Up
                    </button>
                </div>
            </section>

            <section className="guest-feed-section">

                {/* <!-- Feed heading --> */}
                <div className="guest-feed-header">
                    <div className="guest-feed-heading">
                        <h2>Explore</h2>
                        <p>Discover amazing images from around the world</p>
                    </div>
                </div>

                {/* <!-- Category filters --> */}
                <div className="guest-feed-categories">
                    <button className="category-btn active">All</button>
                    <button className="category-btn">Nature</button>
                    <button className="category-btn">Anime</button>
                    <button className="category-btn">Aesthetic</button>
                    <button className="category-btn">Gaming</button>
                    <button className="category-btn">Technology</button>
                    <button className="category-btn">Travel</button>
                    <button className="category-btn">Art</button>
                    <button className="category-btn">Food</button>
                    <button className="category-btn">Wallpaper</button>
                </div>

                {/* <!-- Image feed --> */}
                <div className="guest-feed-grid">
                    {
                        feed.map((post) => {
                            return (
                                <div className="guest-feed-card" key={post._id}>
                                    <img src={post.imageUrl} />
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

        </div>
    );
}


export default GuestPage;