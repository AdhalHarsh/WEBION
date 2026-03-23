import Navbar from './Navbar';
import Footer from './Footer';
import ChatWidget from './ai-chat/ChatWidget';

function Layout({ children }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      {children}
      <Footer />
      <ChatWidget />
    </div>
  );
}

export default Layout;