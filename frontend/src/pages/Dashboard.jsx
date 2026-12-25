import { api } from '../api';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';
import defaultAvatar from '../assets/default-avatar.png';

function DashBoard({ loginUser, setLoginUser }) {

    const [myPost, setMyPost] = useState([]);
    const [following, setFollowing] = useState([]);
    const [follower, setFollower] = useState([]);
    const [followerCount, setFollowerCount] = useState(0);
    const [followingCount, setFollowingCount] = useState(0);

    const navigate = useNavigate();

    console.log(loginUser?.id);

    const HandleClick = (post) => {
        console.log(post);
        navigate('/dashboard/explore', {
            state: post
        });
    }

    useEffect(() => {
        const getMyDetails = async () => {
            try {
                const postResponse = await api.get('/user/me/posts');
                const followerResponse = await api.get(`/user/${loginUser?.id}/followers`);
                const followingResponse = await api.get(`/user/${loginUser?.id}/following`);
                setMyPost(postResponse.data?.data)
                setFollowing(followerResponse.data?.data.following)
                setFollower(followingResponse.data?.data.follower)
                setFollowerCount(followerResponse.data?.data.totalFollowers)
                setFollowingCount(followingResponse.data?.data.totalFollowing)
                // console.log(postResponse.data?.data);
                // console.log(followerResponse.data?.data.totalFollowers);
            } catch (error) {
                console.group(error.message);
            }
        }
        getMyDetails();
    });
    return (
        <div className="dash-board">
            <div className='header'>
                <div className="profile">
                    <div className="user-details">
                        <img className="user-avatar" src={loginUser.avatar || defaultAvatar}></img>
                        <p id="user-name">{loginUser.name}</p>
                    </div>
                    <div className="follow-details">
                        <p id="follower-count">Followers: {followerCount}</p>
                        <p id="folowing-count">Following: {followingCount}</p>
                    </div>
                </div>
                <div className="navigate-buttons">
                    <button id='navigate-to-saved-post'>Saved posts</button>
                    <button id='navigate-to-liked-post'>Liked Posts</button>
                    <button id='navigate-to-create-post' onClick={() => navigate('/create')}>Create a Post</button>
                </div>
            </div>
            <div>
                {/* {defalut page: My Posts} */}
                {(myPost.length !== 0) ?

                    (<div className='my-posts'>
                        {
                            myPost.map((post) => {

                                return (
                                    <div className='post-card' key={post._id} onClick={() => { HandleClick(post) }}>
                                        <div className='post-image'>
                                            <img src={post.imageUrl} />
                                        </div>
                                        <div post='post-details' className='post-details'>
                                            <img src={loginUser.avatar || defaultAvatar} />
                                            <p>{post.title}</p>
                                        </div>
                                    </div>
                                );
                            })
                        }
                    </div>) :

                    (<div className="empty-posts">
                        <p>No Posts Created Yet</p>
                    </div>)
                }
            </div>
        </div>
    );
}

export default DashBoard;