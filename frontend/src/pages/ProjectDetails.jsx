import { useParams, useLocation } from "react-router-dom";
import "../static/ProjectDetails.css";
import InviteModal from "../components/InviteModal";
import { useState, useEffect, useRef } from "react";
import TaskModal from "../components/TaskModal";
import OverviewModal from "../components/OverviewModal";

function ProjectDetails({ isSidebarOpen }) {
  const { id } = useParams(); // Project ID
  const location = useLocation();

  const projectName = location.state?.name || "Unknown Project";
  const [projectDescription, setProjectDescription] = useState(
    location.state?.description || "No description available.",
  );

  const [tasks, setTasks] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [taskInput, setTaskInput] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [modalShow, setModalShow] = useState(false);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const taskRef = useRef(null);

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [members, setMembers] = useState([]);
  const [adminProjects, setAdminProjects] = useState([]);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    document.title = `My Project - ${projectName}`;
    fetchUser();
    fetchTasks();
  }, [id]);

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
        `http://localhost:3000/api/project_user?user_id=${userId}&project_id=${id}`,
        {
          method: "GET",
          credentials: "include",
        },
      );
      const data = await response.json();

      const adminProjectIds =
        data.results
          ?.filter((project) => project.role === "admin")
          .map((project) => project.project_id) || [];

      setAdminProjects(adminProjectIds);
    } catch (error) {
      console.error("Error fetching admin projects:", error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await fetch(
        "http://localhost:3000/api/tasks?proect_id=${id}",
        {
          method: "GET",
          credentials: "include",
        },
      );
      const data = await response.json();
      console.log(data.results);
      setTasks(data.results || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const addTask = async () => {
    if (taskInput.trim() !== "") {
      const newTask = {
        name: taskInput,
        status: "processing",
        due_date: taskDueDate ? new Date(taskDueDate).toISOString() : null,
        project_id: parseInt(id),
      };

      try {
        const response = await fetch("http://localhost:3000/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(newTask),
        });

        if (!response.ok) throw new Error("Failed to create task.");

        fetchTasks();
      } catch (error) {
        console.error("Error adding task:", error);
      }
    }
    setIsAdding(false);
  };

  const completeTask = async (taskId, currentStatus) => {
    try {
      if (currentStatus === "completed") {
        await fetch(`http://localhost:3000/api/tasks/${taskId}`, {
          method: "DELETE",
          credentials: "include",
        });
      } else {
        const updatedTask = { id: taskId, status: "completed" };

        await fetch("http://localhost:3000/api/tasks", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(updatedTask),
        });
      }

      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleUpdateTask = async (updatedTask) => {
    try {
      const response = await fetch("http://localhost:3000/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updatedTask),
      });

      if (!response.ok) throw new Error("Failed to update task.");

      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  // Check if the user is an admin for the current project
  const isAdmin = adminProjects.includes(parseInt(id));

  return (
    <div
      className={`projectDetails-container ${
        isSidebarOpen ? "sidebar-open" : "sidebar-closed"
      }`}
    >
      <div className="container">
        <div className="project-header">
          <div className="project-title">
            <h1>{projectName}</h1> <span className="sep">|</span>
            <span className="overview" onClick={() => setIsOverviewOpen(true)}>
              Overview
            </span>
          </div>
          {isAdmin && (
            <div className="header-actions">
              <div className="add-task-proj" onClick={() => setIsAdding(true)}>
                + Add task
              </div>
              <div className="invite-btn" onClick={() => setIsInviteOpen(true)}>
                + Invite
              </div>
            </div>
          )}
        </div>

        <div className="project-content">
          <div className="task-section">
            <table className="project-task-table">
              <thead className="table-head">
                <tr>
                  <th>Task Name</th>
                  <th>Assignee</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {isAdding && (
                  <tr className="new-task-row" ref={taskRef}>
                    <td>
                      <input
                        type="text"
                        placeholder="Enter task name"
                        value={taskInput}
                        onChange={(e) => setTaskInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addTask()}
                        autoFocus
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        value={taskDueDate}
                        onChange={(e) => setTaskDueDate(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addTask()}
                      />
                    </td>
                    <td>
                      <span className="status-badge status-processing">Processing</span> {/* กำหนดค่าเริ่มต้นเป็น Processing เท่านั้น */}
                    </td>
                  </tr>
                )}

                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td
                      onClick={() => {
                        setSelectedTask(task);
                        setModalShow(true);
                      }}
                    >
                      <span className="task-proj-name">{task.name}</span>
                    </td>
                    <td>{task.assignee || "N/A"}</td>
                    <td>
                      {task.due_date ? task.due_date.split("T")[0] : "N/A"}
                    </td>
                    <td>
                      <span className={`status-badge ${task.status === "processing" ? "status-processing" 
                          : task.status === "reviewing" ? "status-reviewing" 
                          : "status-completed"}`}>
                          {task.status === "processing" ? "Processing" 
                          : task.status === "reviewing" ? "Reviewing" 
                          : "Completed"}
                      </span>
                  </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TaskModal
            show={modalShow}
            onHide={() => setModalShow(false)}
            task={selectedTask}
            onSave={handleUpdateTask}
          />
        </div>

        <InviteModal
          show={isInviteOpen}
          onHide={() => setIsInviteOpen(false)}
          members={members}
          setMembers={setMembers}
          projectId={id}
        />
        <OverviewModal
          show={isOverviewOpen}
          onHide={() => setIsOverviewOpen(false)}
          projectDescription={projectDescription}
          setProjectDescription={setProjectDescription}
          members={members}
        />
      </div>
    </div>
  );
}

export default ProjectDetails;
