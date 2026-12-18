import { useLocation, useNavigate } from "react-router-dom";
import '../styles/ExplorePageStyle.css';
import { useState, useEffect, useRef } from "react";
import { api } from '../api.js';

function ExploreImagesPage({ login, loginUser }) {
    const location = useLocation();
    const post = location.state;
    const navigate = useNavigate();
    const [feed, setFeed] = useState([]);
    const [likecount, setLikeCount] = useState(0);
    const [comments, setComments] = useState([]);
    const [isLiked, setIsLiked] = useState(false);
    const textareaRef = useRef(null);

    const HandleLike = async () => {
        try {
            if (isLiked === false) {
                await api.post(`/like/${post._id}`);
                setIsLiked(true);
                setLikeCount(prev => prev + 1);
            }
        } catch (error) {
            console.log(error.message);
        }
    }

    const HandleUnlike = async () => {
        try {
            if (isLiked === true) {
                await api.delete(`/like/${post._id}`);
                setIsLiked(false);
                setLikeCount(prev => prev - 1);
            }
        } catch (error) {
            console.log(error.message);
        }
    }

    const HandleClick = (post) => {
        navigate('/post', {
            state: post
        });
    }

    const HandleComment = async (e) => {
        e.preventDefault();
        const commentObject = {
            comment: textareaRef.current.value?.trim(),
            imageId: post._id
        }
        try {
            if (commentObject.comment) {
                await api.post('/comment', commentObject);
                const comments = await api.get(`/comment/image/${post._id}`);
                setComments(comments.data.data);
            }
        } catch (error) {
            console.log(error.messaage);
        } finally {
            // console.log(commentObject);
            textareaRef.current.value = '';
        }
    }


    useEffect(() => {
        const getPostDetails = async () => {
            const like = await api.get(`/image/${post._id}/like`);
            const comments = await api.get(`/comment/image/${post._id}`);
            setLikeCount(like?.data?.data?.totalLikes);
            setComments(comments.data.data);
            const likeExist = await like?.data?.data?.likes.some((like) => {
                return like.owner?._id === loginUser?.id
            });
            if (likeExist) {
                setIsLiked(true);
            } else {
                setIsLiked(false);
            }
            //console.log(likeExist);
        }

        getPostDetails();

    }, [post._id]);



    useEffect(() => {

        const fetchFeed = async () => {
            try {
                const response = (await api.get('/image/explore')).data;
                const newFeed = response.data.filter((feedpost) => {
                    if (feedpost._id !== post._id) {
                        return feedpost;
                    }
                });
                setFeed(newFeed);
            } catch (error) {
                console.log(error.message);
            }
        }

        fetchFeed();
        window.scrollTo({
            top: 0,
            behavior: 'instant'
        });
    }, [post._id]);

    return (
        <div className="post-page">
            <div className="header">
                <button className="home-button" onClick={() => navigate('/')}>
                    Home
                </button>
                {
                    login ?
                        (<div className="login-user-detail">
                            <img className="login-user-avatar" src={loginUser.avatar}></img>
                            <p id='login-username'>{loginUser.name}</p>
                        </div>) :
                        <></>
                }
            </div>

            <div className="post">

                <div className="image-section">

                    <div className="post-image">
                        <img src={post.imageUrl} alt={post.title} />
                    </div>

                    <div className="post-details">
                        <p id="post-title">{post.title}</p>

                        <div className="post-owner">
                            <img
                                id="post-owner-avatar"
                                src={post?.owner?.avatar}
                                alt=""
                            />
                            <p id="post-owner-name">
                                {post?.owner?.userName}
                            </p>
                        </div>

                        <p id="like-count">Likes: {likecount}</p>
                        {
                            isLiked ?
                                (<button className="like-button" onClick={HandleUnlike}>Unlike</button>) :
                                (<button className="like-button" onClick={HandleLike}>Like</button>)
                        }
                    </div>

                </div>

                <div className="comment-section">

                    <h3>Comments</h3>

                    {comments.map((comment) => (
                        <div className="comment" key={comment?._id}>
                            <img
                                className="owner-avatar"
                                src={comment?.owner?.avatar}
                                alt=""
                            />
                            <p className="comment-text">
                                {`${comment?.content}`}
                            </p>
                        </div>
                    ))}

                </div>

                <form id="comment-form" onSubmit={HandleComment}>
                    <textarea
                        ref={textareaRef}
                        className="comment-input"
                        placeholder="Add a comment..."
                    ></textarea>
                    <button id='submit-button' type="submit">Post</button>
                </form>
            </div>

            <h2 className="related-heading">More like this</h2>

            <div className="related-post">
                {feed.map((post) => (
                    <div className="post-card" key={post._id} onClick={() => { HandleClick(post) }}>
                        <div className="post-image">
                            <img src={post.imageUrl} alt={post.title} />
                        </div>

                        <div className="post-details">
                            <img src={post.owner.avatar} alt="" />
                            <p>{post.title}</p>
                        </div>
                    </div>
                ))}
            </div>

        </div>
    );
}

export default ExploreImagesPage;