import '../static/Project.css';
import { Link } from "react-router-dom";
import { useState } from 'react';
import ProjectModal from '../components/ProjectModal';

function Project({ isSidebarOpen }) {
    const [modalShow, setModalShow] = useState(false);
    const [projects, setProjects] = useState([
        { id: 1, name: "Website Redesign", icon: "🌐", description: "welcome in this project we will..."},
        { id: 2, name: "Marketing Campaign", icon: "📢", description: "hey time to promot, we wil..."},
    ]);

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
                        {/* show message if project is not exist*/}
                        {projects.length === 0 ? (
                            <p className="empty-message">No projects yet. Add one now! 🚀</p>
                        ) : (
                            projects.map((project) => (
                                <Link 
                                key={project.id} 
                                to={`/project/${project.id}`} 
                                state={{ name: project.name, description: project.description}}
                                className="custom-card-link">
                                    <div className="custom-card">
                                        <div className="card-header gradient-header">
                                            <span className="icon">{project.icon}</span>
                                        </div> 
                                        <div className="card-body">
                                            <h5 className="card-title">{project.name}</h5>
                                        </div>
                                    </div>
                                </Link>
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
