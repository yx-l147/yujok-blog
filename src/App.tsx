import { createBrowserRouter, createRoutesFromElements, RouterProvider, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { ArchivePage } from './pages/ArchivePage';
import { PostsPage } from './pages/PostsPage';
import { PostPage } from './pages/PostPage';
import { ThoughtsPage } from './pages/ThoughtsPage';
import { ThoughtDetailPage } from './pages/ThoughtDetailPage';
import { BookPage } from './pages/BookPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { SchedulePage } from './pages/SchedulePage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

const router = createBrowserRouter(createRoutesFromElements(
  <Route element={<AppLayout />}>
    <Route index element={<HomePage />} />
    <Route path="/archive" element={<ArchivePage />} />
    <Route path="/posts" element={<PostsPage />} />
    <Route path="/posts/:slug" element={<PostPage />} />
    <Route path="/thoughts" element={<ThoughtsPage />} />
    <Route path="/thoughts/:slug" element={<ThoughtDetailPage />} />
    <Route path="/book" element={<BookPage />} />
    <Route path="/book/:id" element={<BookDetailPage />} />
    <Route path="/schedule" element={<SchedulePage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route>
));

export default function App() {
  return <RouterProvider router={router} />;
}
