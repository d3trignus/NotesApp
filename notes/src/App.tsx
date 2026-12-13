import { createBrowserRouter, Link } from "react-router"
import { RouterProvider } from "react-router/dom"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import { AuthProvider } from "./context/AuthContext"
import Layout from "./pages/Layout"
import RegisterPage from "./pages/RegisterPage"
import CreateNotePage from "./pages/CreateNotePage"
import NotFoundPage from "./pages/NotFoundPage"
import ErrorPage from "./pages/ErrorPage"
import EditNotePage from "./pages/EditNotePage"
import NoteDetailsPage from "./pages/NoteDetailsPage"
import NoteLayout from "./pages/NoteLayout"

const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        path: "/",
        element: (
          <div>
            <div>Home Page</div>
            <Link to="/login">Login</Link>
          </div>
        ),
      },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      {
        element: <Layout />,
        children: [
          { path: "/notes", element: <NotesPage /> },
          {
            path: "/notes/new",
            element: <CreateNotePage />,
          },
          {
            path: "/notes/:id",
            element: <NoteLayout />,
            children: [
              { index: true, element: <NoteDetailsPage /> },
              { path: "edit", element: <EditNotePage /> },
            ],
          },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
