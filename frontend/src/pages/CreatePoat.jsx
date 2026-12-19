import { api } from '../api';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/CreatePoat.css';

function CreatePost({ loginUser, setLoginUser }) {

    const navigate = useNavigate();
    const [following, setFollowing] = useState([]);
    const [follower, setFollower] = useState([]);
    const [followerCount, setFollowerCount] = useState(0);
    const [followingCount, setFollowingCount] = useState(0);

    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [loading, setLoading] = useState('notLoading')


    console.log(loginUser?.id);

    const HandleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData(e.target);
        const details = Array.from(formData.entries());
        if (!details[0][1] || !details[1][1] || !details[2][1] || !details[3][1]) {
            console.log("Invalid Input");
            return;
        }

        try {
            setLoading('loading');
            const response = await api.post('/image', formData);
            console.log(response);
            setLoading('loaded');
            setTimeout(() => {
                setLoading('notLoading');
            }, 2000);
        } catch (error) {
            console.log("Upload failed: " + error);
            setLoading('ulpoadfailed');
            setTimeout(() => {
                setLoading('notLoading');
            }, 2000);
        }
    }

    const handleFileChange = (e) => {
        const file = e.target.files?.[0] || null;
        setSelectedFile(file);

        if (!file) {
            setPreviewUrl(null);
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);
        console.log(objectUrl);
    };

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    useEffect(() => {
        const getMyDetails = async () => {
            try {
                const followerResponse = await api.get(`/user/${loginUser?.id}/followers`);
                const followingResponse = await api.get(`/user/${loginUser?.id}/following`);
                setFollowing(followerResponse.data?.data.following)
                setFollower(followingResponse.data?.data.follower)
                setFollowerCount(followerResponse.data?.data.totalFollowers)
                setFollowingCount(followingResponse.data?.data.totalFollowing)

            } catch (error) {
                console.group(error.message);
            }
        }
        getMyDetails();
    }, []);


    return (
        <div className="createpage-dash-board">
            <div className='createpage-header'>
                <div className="createpage-profile">
                    <div className="createpage-user-details">
                        <img className="createpage-user-avatar" src={loginUser.avatar}></img>
                        <p id="user-name">{loginUser.name}</p>
                    </div>
                    <div className="createpage-follow-details">
                        <p id="createpage-follower-count">Followers: {followerCount}</p>
                        <p id="createpage-folowing-count">Following: {followingCount}</p>
                    </div>
                </div>
                <div className="createpage-navigate-buttons">
                    <button
                        id='createpage-navigate-to-my-post'
                        onClick={() => navigate('/dashboard')}>My Posts</button>
                    <button id='createpage-navigate-to-saved-post'>Saved posts</button>
                    <button id='createpage-navigate-to-liked-post'>Liked Posts</button>
                </div>
            </div>
            <form id='create-post-form' onSubmit={HandleSubmit}>
                <label htmlFor="image-input" className="upload-box">
                    <input
                        id="image-input"
                        name="post"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                    />

                    {!previewUrl && <p>Click here to upload an image</p>}

                    {previewUrl && <img src={previewUrl} alt="Image preview" />}
                </label>
                <div id='post-details'>
                    <input name='title' type='text' placeholder='Title'></input>
                    <input name='description' type='text' placeholder='Description'></input>
                    <input name='tags' type='text' placeholder='Add tags'></input>
                </div>
                <button type='submit'>Create</button>
            </form>

            {loading === 'loading' && (<div id='loading'>Uploading....</div>)}
            {loading === 'loaded' && (<div id='loading'>Uploaded!</div>)}
            {loading === 'ulpoadfailed' && (<div id='loading'>Uploaded Failed Try again.</div>)}
        </div>
    );
}

export default CreatePost;