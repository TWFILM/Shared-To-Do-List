import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "../static/Card.css";
import "../static/Taskcard.css";

const TaskCard = () => {
  const [tasks, setTasks] = useState([]);
  const [filterTaskStatus, setFilterTaskStatus] = useState("processing");
  const [isAdding, setIsAdding] = useState(false);
  const [newlyAddedTaskId, setNewlyAddedTaskId] = useState(null);

  useEffect(() => {
    fetchTasks();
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

  const updateTaskStatus = async (taskId, currentStatus) => {
    try {
      let newStatus = "";

      if (currentStatus === "processing") {
        newStatus = "reviewing";
      } else if (currentStatus === "reviewing") {
        newStatus = "completed";
      }

      const updatedTask = { id: taskId, status: newStatus };

      await fetch(`http://localhost:3000/api/tasks`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
        credentials: "include",
      });

      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const addTask = async () => {
    if (taskInput.trim() !== "") {
      const newTask = {
        name: taskInput,
        description: "",
        status: "processing",
        due_date: new Date(taskDueDate).toISOString(),
        project_id: null,
      };

      try {
        const response = await fetch("http://localhost:3000/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(newTask),
        });

        if (response.status === 401) {
          alert("Please log in before creating a task.");
          window.location.href = "/login";
          return;
        }

        const data = await response.json();
        setTasks((prevTasks) => [data.results, ...prevTasks]);

        setTaskInput("");
        setTaskDueDate("");
        setNewlyAddedTaskId(data.results.id);
      } catch (error) {
        console.error("Error adding task:", error);
      }
    }
    setIsAdding(false);
  };

  return (
    <div className="task-card">
      <div className="task-header">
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
        {isAdding && filterTaskStatus === "processing" && (
          <li>
            <input
              className="new-task"
              type="text"
              placeholder="Write a task name"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              autoFocus
            />
            <input
              className="date-picker"
              type="date"
              value={taskDueDate}
              onChange={(e) => setTaskDueDate(e.target.value)}
            />
            <select
              name="project"
              id="projects"
              value={taskProject}
              onChange={(e) => setTaskProject(e.target.value)}
            >
              <option value="">Select Project</option>
              <option value="1">Project 1</option>
              <option value="2">Project 2</option>
            </select>
          </li>
        )}

        <AnimatePresence>
          {tasks.map((task) => (
            <motion.li
              key={task.id}
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
              className={`task-item`}
            >
              <span className="task-text">{task.name}</span>
              {task.project_id && (
                <span className="task-project">Project {task.project_id}</span>
              )}
              {task.due_date && (
                <span className="task-due-date">
                  {task.due_date.split("T")[0]}
                </span>
              )}

              {task.status === "processing" && (
                <button
                  className="task-action-btn"
                  onClick={() => updateTaskStatus(task.id, "processing")}
                >
                  Move to Reviewing
                </button>
              )}

              {task.status === "reviewing" && (
                <button
                  className="task-action-btn"
                  onClick={() => updateTaskStatus(task.id, "reviewing")}
                >
                  Move to Completed
                </button>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
};

export default TaskCard;
