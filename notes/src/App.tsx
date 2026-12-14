import { createBrowserRouter, Link } from "react-router"
import { RouterProvider } from "react-router/dom"
import LoginPage from "./pages/auth/LoginPage"
import NotesPage from "./pages/notes/NotesPage"
import { AuthProvider } from "./context/AuthContext"
import Layout from "./layouts/Layout"
import RegisterPage from "./pages/auth/RegisterPage"
import CreateNotePage from "./pages/notes/CreateNotePage"
import NotFoundPage from "./pages/NotFoundPage"
import ErrorPage from "./pages/ErrorPage"
import EditNotePage from "./pages/notes/EditNotePage"
import NoteDetailsPage from "./pages/notes/NoteDetailsPage"
import NoteLayout from "./layouts/NoteLayout"
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"

const queryClient = new QueryClient()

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
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  )
}
