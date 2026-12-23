import { useLocation, useNavigate } from "react-router-dom";
import '../styles/ExplorePageStyle.css';
import { useState, useEffect, useRef } from "react";
import { api } from '../api.js';
import defaultAvatar from '../assets/default-avatar.png';

function ExploreImagesPage({ login, loginUser }) {
    const location = useLocation();
    const post = location.state;
    const navigate = useNavigate();
    const [feed, setFeed] = useState([]);
    const [likecount, setLikeCount] = useState(0);
    const [comments, setComments] = useState([]);
    const [isLiked, setIsLiked] = useState(false);

    const [isFollowing, setIsFollowing] = useState(false);

    const textareaRef = useRef(null);


    const RequestFollow = async () => {

        if(isFollowing === true) return;
        if (!login) {
            console.log("Login to  follow");
            return;
        }
        try {
            await api.post(`follow/${post?.owner?._id}`);
            setIsFollowing(true);
            
        } catch (error) {
           console.log(error.message || "error while sending follow request");
        }
    }

    const RequestUnfollow = async () => {

        if(isFollowing === false) return;
        try {
            await api.delete(`follow/${post?.owner?._id}`);
            setIsFollowing(false);
        } catch (error) {
            console.log(error.message || "error while sending unfollow request");
        }
    }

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
        }
        getPostDetails();

    }, [post._id, loginUser?.id]);

    useEffect(() => {
        const FetchFollowers = async () => {
            const response = await api.get(`/user/${post?.owner?._id}/followers`);
            const followers = response?.data?.data?.followers;
            for(const follower of followers) {
                if(follower.follower?._id === loginUser?.id) {
                    setIsFollowing(true);
                }
            }
        }
        FetchFollowers();
    }, [post?.owner?._id, loginUser?.id, loginUser]);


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
                console.log(error.message || "Error while fetching feed");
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
            {/* Header */}
            <div className="header">
                <button className="home-button" onClick={() => navigate('/')}>
                    Home
                </button>

                {login && (
                    <div className="login-user-detail">
                        <img
                            className="login-user-avatar"
                            src={loginUser?.avatar || defaultAvatar}
                            alt={loginUser?.name}
                        />
                        <p id="login-username">{loginUser?.name}</p>
                    </div>
                )}
            </div>

            {/* Main Post */}
            <div className="post">
                <div className="image-section">
                    {/* Image */}
                    <div className="post-image">
                        <img src={post.imageUrl} alt={post.title} />
                    </div>

                    {/* Details */}
                    <div className="post-details">
                        <h1 id="post-title">{post.title}</h1>

                        <div className="post-owner">
                            <img
                                id="post-owner-avatar"
                                src={post?.owner?.avatar || defaultAvatar}
                                alt={post?.owner?.userName || "Owner"}
                            />
                            <p id="post-owner-name">{post?.owner?.userName}</p>
                            {

                                (loginUser && post?.owner?._id !== loginUser.id && !isFollowing) &&
                                (<button
                                    id='follow-button'
                                    onClick={RequestFollow}
                                >Follow
                                </button>)
                            }
                            {
                                (loginUser && post?.owner?._id !== loginUser.id && isFollowing) &&
                                (<button
                                    id='unfollow-button'
                                    onClick={RequestUnfollow}
                                >Unfollow
                                </button>)
                            }
                        </div>

                        <div className="like-row">
                            <p id="like-count">{likecount} likes</p>
                            <button className="like-button" onClick={isLiked ? HandleUnlike : HandleLike}>
                                {isLiked ? "Unlike" : "Like"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Comments */}
                <div className="comment-section">
                    <h3>Comments</h3>

                    {comments.length === 0 ? (
                        <p className="no-comments">No comments yet.</p>
                    ) : (
                        comments.map((comment) => (
                            <div className="comment" key={comment._id}>
                                <img
                                    className="owner-avatar"
                                    src={comment?.owner?.avatar || defaultAvatar}
                                    alt={comment?.owner?.userName || "User"}
                                />
                                <div className="comment-body">
                                    <span className="comment-author">
                                        {comment?.owner?.userName}
                                    </span>
                                    <p className="comment-text">{comment?.content}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Comment Form */}
                <form id="comment-form" onSubmit={HandleComment}>
                    <textarea
                        ref={textareaRef}
                        className="comment-input"
                        placeholder="Add a comment..."
                        rows={3}
                    />
                    <button id="submit-button" type="submit">
                        Post
                    </button>
                </form>
            </div>

            {/* Related Posts */}
            <h2 className="related-heading">More like this</h2>

            <div className="related-post">
                {feed.map((relatedPost) => (
                    <div
                        className="post-card"
                        key={relatedPost._id}
                        onClick={() => HandleClick(relatedPost)}
                    >
                        <div className="post-image">
                            <img src={relatedPost.imageUrl} alt={relatedPost.title} />
                        </div>
                        <div className="post-details">
                            <img
                                src={relatedPost.owner?.avatar || defaultAvatar}
                                alt={relatedPost.owner?.userName || ""}
                            />
                            <p>{relatedPost.title}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ExploreImagesPage;