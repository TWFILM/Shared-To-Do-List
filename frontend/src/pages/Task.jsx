import '../assets/Task.css';
function Task({ isSidebarOpen }) {
    return (
        <div className={`task-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <h1>Task Page</h1>
            <p>sdsdsd</p>
        </div>
    );
}

export default Task;
