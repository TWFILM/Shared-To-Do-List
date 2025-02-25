import '../static/Task.css';

function Task({ isSidebarOpen }) {
    return (
        <div className={`task-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <div className='container'>
                <h1>Task Page</h1>
            </div>
       
        </div>
    );
}

export default Task;
