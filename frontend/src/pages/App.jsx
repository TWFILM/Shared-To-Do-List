import TaskCard from "../components/Taskcard";
import Projectcard from "../components/Projectcard";
import "../static/App.css";
import CalendarApp from "../components/CalendarApp";

function App({ isSidebarOpen, username }) {
  return (
    <div className="app-container">
      {/* Sidebar Component - Always Present */}
      {/* <Sidebar toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} /> */}
      <div
        className={`main-content ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
      >
        {/* greeting */}
        <div className="greeting">
          <p>Wednesday, January 22</p>
          <h2>Good afternoon, {username}</h2>
        </div>

<<<<<<< HEAD
          {/* Buttons */}
          <div className='cards-container'>
            <TaskCard />
            <Projectcard />
            
          </div>
=======
        {/* Buttons */}
        <div className="cards-container">
          <TaskCard />
          <Projectcard />
        </div>
        <div className="cards-container">
          <CalendarApp />
>>>>>>> 5f5a72b (update theme for calendar)
        </div>
      </div>
    </div>
  );
}

export default App;
