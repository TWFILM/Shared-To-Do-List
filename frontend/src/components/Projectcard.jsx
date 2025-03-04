import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../static/Projectcard.css";
import ProjectModal from "../components/ProjectModal";

const Projectcard = () => {
  const [projects, setProjects] = useState([]);
  const [modalShow, setModalShow] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/projects/user", {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();
      setProjects(data.results || []);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  

  const handleSaveProject = async (projectInfo) => {
    const newProject = {
      name: projectInfo.name,
      status: "processing",
      description: projectInfo.description,
    };

    try {
      const response = await fetch("http://localhost:3000/api/projects", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newProject),
      });

      if (response.status === 401) {
        alert("Please log in before creating a project.");
        window.location.href = "/login";
        return;
      }

      setModalShow(false); // Close modal
      fetchProjects(); // Refresh project list

      // Redirect to Project.jsx
      navigate("/projects");
    } catch (error) {
      console.error("Error adding project:", error);
    }
  };

  return (
    <div className="project-card">
      <div className="project-header" style={{ cursor: "pointer" }} onClick={() => navigate("/projects")}>
        <p>Projects</p>
      </div>

      <div className="create-project">
        <button className="create-button" onClick={() => setModalShow(true)}>
          + Create project
        </button>
      </div>

      
      <div className="project-list">
        {projects.length === 0 ? (
          <p className="no-project-message">There are no current projects.</p>
        ) : (
          projects.map((project, idx) => (
            <div key={idx} className="project-item" 
              onClick={() => navigate(`/project/${project.id}`, { state: { name: project.name, description: project.description} })} 
            >
              <div className="project-icon">📄</div>
              <span className="project-name">{project.name}</span>
            </div>
          ))
        )}
      </div>

      {/* Project Modal */}
      <ProjectModal
        show={modalShow}
        onHide={() => setModalShow(false)}
        onSave={handleSaveProject}
      />
    </div>
  );
};

export default Projectcard;
