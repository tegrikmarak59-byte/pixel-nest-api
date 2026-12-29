import { useState, useEffect } from "react"
import { api, setAccessToken } from "../api"
import { useNavigate, useLocation } from "react-router-dom";
import "../style/PostDetailsPage.css";
import logo from '../assets/PixelNest.png'
import avatar from '../assets/hero.png'
import saveicon from "../assets/saveicon.png"

function PostDetailsPage({ user, setUser, isLogin, setIsLogin }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [moreActionVisibility, setMoreActionVisibility] = useState(false);
    const post = location.state?.selectedPost;
    const [feed, setFeed] = useState([]);
    const [id, setId] = useState(user?._id);

    if (!isLogin) {
        navigate("/guest");
    }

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


    const GoToPostDetails = (post) => {
        window.scrollTo({
            top: 0,
            behavior: "instant"
        });
        navigate("/post", {
            state: {
                selectedPost: post
            }
        });
    }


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


    if (!post) {
        return (
            <div className="post-not-found">
                <h2>Post not found</h2>
                <button onClick={() => navigate("/guest")}>
                    Back to Home
                </button>
            </div>
        );
    }

    //console.log(location.state.selectedPost);

    return (
        <div className="post-details-page">
            <section className="header-section">
                <div className="home-header-content">
                    <div className="logo" onClick={() => navigate("/")}>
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
            <button id="back-button" onClick={() => navigate(-1)}>Back</button>
            <section className="main-post-section">
                <section className="post-image-section">
                    <div className="post-imgae-content">
                        <img id="selected-post" src={location?.state?.selectedPost?.imageUrl} />
                    </div>
                </section>
                <section className="comment-and-detail-section">
                    <section className="detail-section">
                        <div className="detail-section-content">
                            <div className="post-owner-and-buttons">
                                <div className="owner-details">
                                    <img id="main-post-owner" src={location?.state?.selectedPost?.owner?.avatar || avatar} />
                                    <p id="main-post-owner-name">{location?.state?.selectedPost?.owner?.fullName}</p>
                                    <p id="main-post-owner-username">{location?.state?.selectedPost?.owner?.userName}</p>
                                </div>
                                <div className="main-post-buttons">
                                    <button id="follow-button">Follow</button>
                                    <button id="like-button">Like</button>
                                    <button id="save-button">Save</button>
                                </div>
                            </div>
                            <div className="main-post-title-and-likecomment-count">
                                <div className="main-post-title">
                                    <p id="post-title">{location?.state?.selectedPost?.title}</p>
                                </div>
                                <div className="main-post-title-likecomment-count">
                                    <p id="like-count">{123} likes</p>
                                    <p id="comment-count">{103} comments</p>
                                </div>
                            </div>
                            <div className="main-post-description">
                                <p id="description">{location?.state?.selectedPost?.description}</p>
                            </div>
                        </div>
                    </section>
                    <section className="comment-section">
                        <div className="comment-section-content">
                            <div className="comment-section-header">
                                <p>Comments({12})</p>
                                <div className="comment-input-and-button">
                                    <textarea id="comment-input"></textarea>
                                    <button id="post-comment-button">Post</button>
                                </div>
                            </div>
                            <div className="comments">


                                {/* example comments */}
                                <div className="comment">
                                    <div className="comment-owner">
                                        <img src="owner.jpg" />
                                        <p>owner name</p>
                                    </div>
                                    <div className="comment">
                                        <p>ksajdoasdqjdoasdqodqo kqkwdslq lkwsqk sdoqk kwqks kksajdoasdqodqo kqkwdslq lkwq lkwsqk sdoqk kwqks k</p>
                                        <p>2d ago</p>
                                    </div>
                                </div>
                                <div className="comment">
                                    <div className="comment-owner">
                                        <img src="owner.jpg" />
                                        <p>owner name</p>
                                    </div>
                                    <div className="comment">
                                        <p>comment</p>
                                        <p>2d ago</p>
                                    </div>
                                </div>
                                <div className="comment">
                                    <div className="comment-owner">
                                        <img src="owner.jpg" />
                                        <p>owner name</p>
                                    </div>
                                    <div className="comment">
                                        <p>comment</p>
                                        <p>2d ago</p>
                                    </div>
                                </div>
                                <div className="comment">
                                    <div className="comment-owner">
                                        <img src="owner.jpg" />
                                        <p>owner name</p>
                                    </div>
                                    <div className="comment">
                                        <p>comment</p>
                                        <p>2d ago</p>
                                    </div>
                                </div>
                                <div className="comment">
                                    <div className="comment-owner">
                                        <img src="owner.jpg" />
                                        <p>owner name</p>
                                    </div>
                                    <div className="comment">
                                        <p>comment</p>
                                        <p>2d ago</p>
                                    </div>
                                </div>
                                <div className="comment">
                                    <div className="comment-owner">
                                        <img src="owner.jpg" />
                                        <p>owner name</p>
                                    </div>
                                    <div className="comment">
                                        <p>comment</p>
                                        <p>2d ago</p>
                                    </div>
                                </div>
                                <div className="comment">
                                    <div className="comment-owner">
                                        <img src="owner.jpg" />
                                        <p>owner name</p>
                                    </div>
                                    <div className="comment">
                                        <p>comment</p>
                                        <p>2d ago</p>
                                    </div>
                                </div>
                                <div className="comment">
                                    <div className="comment-owner">
                                        <img src="owner.jpg" />
                                        <p>owner name</p>
                                    </div>
                                    <div className="comment">
                                        <p>comment</p>
                                        <p>2d ago</p>
                                    </div>
                                </div>
                                <div className="comment">
                                    <div className="comment-owner">
                                        <img src="owner.jpg" />
                                        <p>owner name</p>
                                    </div>
                                    <div className="comment">
                                        <p>comment</p>
                                        <p>2d ago</p>
                                    </div>
                                </div>


                            </div>
                        </div>
                    </section>
                </section>
            </section>

            <h2 className="similar-posts-heading">Similar posts</h2>

            <section className="guest-feed-section">

                {/* <!-- Image feed --> */}
                <div className="guest-feed-grid">
                    {
                        feed.map((post) => {
                            if (post?._id !== location?.state?.selectedPost?._id) {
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
                            }
                        })
                    }

                </div>

            </section>
        </div>
    );
}

export default PostDetailsPage;
