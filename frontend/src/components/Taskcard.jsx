import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "../static/Card.css";
import "../static/Taskcard.css";

const TaskCard = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [filterTaskStatus, setFilterTaskStatus] = useState("processing");
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
    fetchProjects();
  }, [filterTaskStatus]);

  const fetchTasks = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/tasks/user", {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();
      console.log(data.results);
      const filteredTasks = (data.results || []).filter(
        (task) => task.status === filterTaskStatus,
      );
      setTasks(filteredTasks || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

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

  const getProjectName = (projectId) => {
    const project = projects.find((p) => p.id === projectId);
    return project ? project.name : null;
  };

  return (
    <div className="task-card">
      <div className="task-header" style={{ cursor: "pointer" }} onClick={() => navigate("/tasks")}>
        <p>My tasks</p>
      </div>

      <div className="task-tabs">
        <span
          className={filterTaskStatus === "processing" ? "active" : ""}
          onClick={() => setFilterTaskStatus("processing")}
        >
          Ongoing
        </span>
        <span
          className={filterTaskStatus === "reviewing" ? "active" : ""}
          onClick={() => setFilterTaskStatus("reviewing")}
        >
          Reviewing
        </span>
        <span
          className={filterTaskStatus === "completed" ? "active" : ""}
          onClick={() => setFilterTaskStatus("completed")}
        >
          Completed
        </span>
      </div>

      <ul className="task-list">
        <AnimatePresence>
          {tasks.map((task) => (
            <motion.li
              key={task.id}
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
              className={`task-item`}
              onClick={() => navigate("/tasks")}
            >
              <span className="task-text">{task.name}</span>
              {task.project_id && (
                <span className="task-project">{getProjectName(task.project_id) || "N/A"}</span>
              )}
              {task.due_date && (
                <span className="task-due-date">
                  {task.due_date.split("T")[0]}
                </span>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
};

export default TaskCard;