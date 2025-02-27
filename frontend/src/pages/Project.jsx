import '../static/Project.css';
import { useState } from 'react';
import ProjectModal from '../components/ProjectModal';

function Project({ isSidebarOpen }) {
    const [modalShow, setModalShow] = useState(false);
    const [projects, setProjects] = useState([]);

    const addProject = (newProject) => {
        const newProjectinfo = { id: projects.length + 1, ...newProject };
        setProjects([...projects, newProjectinfo]);
    };

    return (
        <div className={`project-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <div className="container">
                <h1>Project Page</h1>

                <div className="add-task-btn" onClick={() => setModalShow(true)}>+ Add project</div>
                
                <div className="project-bg">
                    <div className="card-container">
                        {/* ✅ Show message if no projects exist */}
                        {projects.length === 0 ? (
                            <p className="empty-message">No projects yet. Add one now! 🚀</p>
                        ) : (
                            projects.map((project) => (
                                <div key={project.id} className="custom-card">
                                    <div className="card-header gradient-header">
                                        <span className="icon">{project.icon}</span>
                                    </div> 
                                    <div className="card-body">
                                        <h5 className="card-title">{project.name}</h5>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
                
                <ProjectModal 
                    show={modalShow} 
                    onHide={() => setModalShow(false)} 
                    onSave={addProject}
                />
            </div>
        </div>
    );
}

export default Project;
