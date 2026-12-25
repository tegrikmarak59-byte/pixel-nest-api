import './App.css';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Dashboard from './pages/Dashboard';
import CreatePost from './pages/CreatePoat';
import ExploreImagesPage from './pages/ExploreImagesPage';
import ExploreMyPosts from './pages/ExploreMyPostPage';
import { useState, useEffect } from 'react';
import { api, setAccessToken } from './api.js';


function App() {
  const [login, setLogin] = useState(false);
  const [loginUser, setLoginUser] = useState({
    id: '',
    name: '',
    avatar: '',
    email: ''
  });
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState('feedLoading');

  const fetchFeed = async () => {
    try {
      setLoading('feedLoading');
      const response = (await api.get('/image/explore')).data;
      setFeed(response.data);
      setLoading('feedLoaded');
    } catch (error) {
      console.log(error.message);
      setLoading('feedLoadFailed');
    }
  }

  useEffect(() => {
    const refreshTokenOnReload = async () => {
      try {
        const response = await api.post('/user/refresh-token');
        if (response.data.data?.accessToken) {
          setAccessToken(response.data.data?.accessToken);
          setLogin(true);

          const user = {
            id: response.data.data?.user?._id,
            name: response.data.data?.user?.userName,
            avatar: response.data.data?.user?.avatar,
            email: response.data.data?.user?.email
          };
          setLoginUser(user);
        }
      } catch (error) {
        setLoginUser(null);
        setLogin(false);
        console.log(`Login failed: ${error.message}`);
      } finally {
        fetchFeed();
      }
    }
    refreshTokenOnReload();
  }, []);

  return (
    <BrowserRouter>

      <Routes>
        <Route path="/" element={
          <HomePage
            login={login}
            loginUser={loginUser}
            setLoginUser={setLoginUser}
            setLogin={setLogin}
            feed={feed}
            fetchFeed={fetchFeed}
            loading={loading} />
        } />
        <Route path="/post" element={
          <ExploreImagesPage
            login={login}
            loginUser={loginUser} />
        } />
        <Route path="/dashboard" element={
          <Dashboard
            loginUser={loginUser}
            setLoginUser={setLoginUser}
          />
        } />
        <Route path={'/create'} element={
          <CreatePost
            loginUser={loginUser}
            setLoginUser={setLoginUser} />
        } />
        <Route path='/dashboard/explore' element={
          <ExploreMyPosts
          login={login}
            loginUser={loginUser} />
        } />

      </Routes>
    </BrowserRouter >
  )
}

export default App
