import Navbar from "./Navbar";
import "./Layout.css";

function Layout({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <div className="app-container">{children}</div>
      </main>
    </div>
  );
}

export default Layout;