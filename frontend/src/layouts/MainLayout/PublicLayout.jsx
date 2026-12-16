import { Outlet } from 'react-router-dom';
import WebsiteHeader from '../Header/WebsiteHeader';
import WebsiteFooter from '../Footer/WebsiteFooter';

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-app-background text-body-text">
      <WebsiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 p-6">
        <Outlet />
      </main>
      <WebsiteFooter />
    </div>
  );
}