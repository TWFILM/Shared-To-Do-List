import TaskCard from '../components/Taskcard';
import Projectcard from '../components/Projectcard';
import '../static/App.css';

function App({isSidebarOpen, username}) {

  return (
      <div className="app-container">
      {/* Sidebar Component - Always Present */}
        {/* <Sidebar toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} /> */}
        <div className={`main-content ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
 
          
          {/* greeting */}
          <div className='greeting'>
            <p>Wednesday, January 22</p>
            <h2>Good afternoon, {username}</h2>
          </div>

          {/* Buttons */}
          <div className='cards-container'>
            <TaskCard />
            <Projectcard />
            
          </div>
        </div>
      </div>
  );
}

export default App;
