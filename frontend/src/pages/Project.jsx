import "../static/Project.css";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import ProjectModal from "../components/ProjectModal";

function Project({ isSidebarOpen }) {
  const [modalShow, setModalShow] = useState(false);
  const [projects, setProjects] = useState([]);
  // const [projectIcon, setProjectIcon] = useState();
  const [adminProjects, setAdminProjects] = useState([]);
  const [userId, setUserId] = useState(null);


  useEffect(() => {
    document.title = "Todo-List - My Project";
    fetchUser();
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

  const deleteProject = async (projectId) => {
    if (!window.confirm("Are you sure you want to delete this project and all its tasks?")) return;

    try {
      // 🔹 ดึง Task ทั้งหมดที่อยู่ใน Project
      const taskResponse = await fetch(`http://localhost:3000/api/tasks?project_id=${projectId}`, {
        method: "GET",
        credentials: "include",
      });

      const taskData = await taskResponse.json();

      // 🔹 ลบ Task ทีละตัว
      if (taskData.results.length > 0) {
        for (const task of taskData.results) {
          await fetch(`http://localhost:3000/api/tasks/${task.id}`, {
            method: "DELETE",
            credentials: "include",
          });
        }
      }

      // 🔹 ลบ Project
      await fetch(`http://localhost:3000/api/projects/${projectId}`, {
        method: "DELETE",
        credentials: "include",
      });

      setProjects((prevProjects) => prevProjects.filter((project) => project.id !== projectId));
    } catch (error) {
      console.error("Error deleting project and tasks:", error);
    }
  };

  const addProject = async (projectInfo) => {
    const newProject = {
      name: projectInfo.name,
      status: "processing",
      description: projectInfo.description,
    };
    // setProjectIcon(projectInfo.icon)
    try {
      const response = await fetch("http://localhost:3000/api/projects", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newProject),
      });

      // console.log(response.status)
      if (response.status === 401) {
        alert("Please log in before creating a project.");
        window.location.href = "/login";
        return;
      }

      // const data = await response.json();

      // setProjects((prevProjects) => [...prevProjects, data.project]);
      await fetchProjects();
      await fetchAdminProjects(userId);
    } catch (error) {
      console.error("Error adding project:", error);
    }
  };

  const fetchUser = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/user", {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();

      if (data && data.id) {
        setUserId(data.id);
        fetchAdminProjects(data.id);
      }
    } catch (error) {
      console.error("Error getting user:", error);
    }
  };

  const fetchAdminProjects = async (userId) => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/project_user?user_id=${userId}`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      const data = await response.json();

      const adminProjectIds =
        data.results?.filter((project) => project.role === "admin").map((project) => project.project_id) || [];

      setAdminProjects(adminProjectIds);
    } catch (error) {
      console.error("Error fetching admin projects:", error);
    }
  };

  return (
    <div
      className={`project-container ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
    >
      <div className="container">
        <h1>Project Page</h1>

        <div className="add-task-btn" onClick={() => setModalShow(true)}>
          + Add project
        </div>

        <div className="project-bg">
          <div className="card-container">
            {projects.length === 0 ? (
              <p className="empty-message">No projects yet. Add one now! 🚀</p>
            ) : (
              projects.map((project) => (
                <div key={project.id} className="custom-card-wrapper">
                  {/* Project Card */}
                  <Link
                    to={`/project/${project.id}`}
                    state={{
                      name: project.name,
                      description: project.description,
                    }}
                    className="custom-card-link"
                  >
                    <div className="custom-card">
                      <div className="card-header gradient-header">
                        <span className="icon">📄</span>
                      </div>
                      <div className="card-body">
                        <h5 className="card-title">{project.name}</h5>
                      </div>
                    </div>
                  </Link>

                  {adminProjects.length > 0 && adminProjects.includes(project.id) && (
                    <button
                      className="delete-button"
                      onClick={() => deleteProject(project.id)}
                    >
                      ✖
                    </button>
                  )}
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
