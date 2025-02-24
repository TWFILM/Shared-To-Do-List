function Project({ isSidebarOpen }) {
    return (
        <div className={`project-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <h1>Project Page</h1>
        </div>
    );
}

export default Project;
