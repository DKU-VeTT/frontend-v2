import { useState } from 'react'
import './App.css'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify';
import AuthPage from './page/AuthPage';
import MainPage from './page/MainPage';
import AIPage from './page/AIPage';
import LoginProvider from './store/LoginProvider';
import ProtectedRoute from './store/ProtectedRoute';
import NotFoundPage from './page/NotFoundPage';
import PlacePage from './page/PlacePage';
import ChatPage from './page/ChatPage';
import MyPage from './page/MyPage';
import AdminPage from './page/AdminPage';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import 'bootstrap/dist/css/bootstrap.min.css';

const router = createBrowserRouter([

  {
    path : "/auth",
    element: (
        <AuthPage />
    ),
  },
  {
    path : "/",
    element: (
        <MainPage />
    ),
  },
  {
    path : "/admin",
    element: (
      <ProtectedRoute>
        <AdminPage />
      </ProtectedRoute>
    ),
  },
  {
    path : "/place",
    element: (
      <ProtectedRoute>
        <PlacePage />
      </ProtectedRoute>
    ),
  },
  {
    path : "/ai",
    element: (
      <ProtectedRoute>
        <AIPage />
      </ProtectedRoute>
    ),
  },
  {
    path : "/chat",
    element: (
      <ProtectedRoute>
        <ChatPage />
      </ProtectedRoute>
    ),
  },
    {
    path : "/my",
    element: (
      <ProtectedRoute>
        <MyPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "*", 
    element: <NotFoundPage />,
  },
]);

function App() {

   return (
      <>
        <LoginProvider>
          <ToastContainer
            toastClassName="custom-toast-container"
            bodyClassName="custom-toast-body"
            />
          <RouterProvider router={router}/>
        </LoginProvider>
      </>
  )
  
}

export default App
