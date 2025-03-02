import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "../static/Card.css";
import "../static/Taskcard.css";

const TaskCard = () => {
  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskProject, setTaskProject] = useState("");
  const [filterTaskStatus, setFilterTaskStatus] = useState("processing");
  const [isAdding, setIsAdding] = useState(false);
  const navigate = useNavigate();
  // const [newlyAddedTaskId, setNewlyAddedTaskId] = useState(null);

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

  const completeTask = async (taskId, currentStatus) => {
    try {
      if (currentStatus === "completed") {
        await fetch(`http://localhost:3000/api/tasks/${taskId}`, {
          method: "DELETE",
          credentials: "include",
        });

        // setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
      } else {
        const updatedTask = {
          id: taskId,
          status: "completed",
        };

        await fetch(`http://localhost:3000/api/tasks`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedTask),
          credentials: "include",
        });

        // setTasks((prevTasks) =>
        //   prevTasks.map((task) =>
        //     task.id === taskId ? { ...task, status: "completed" } : task
        //   )
        // );
      }

      // setTimeout(() => {
      //   setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
      // }, 400);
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
        
        console.log(response.status);
        if (response.status === 401) {
          alert("Please log in before creating task.");
          window.location.href = "/login";
          return;
        }

        const data = await response.json();
        setTasks((prevTasks) => [data.results, ...prevTasks]);

        setTaskInput("");
        setTaskDueDate("");
        // setNewlyAddedTaskId(data.results.id);
      } catch (error) {
        console.error("Error adding task:", error);
      }
    }
    setIsAdding(false);
  };

  // const upcoming = () => setFilterTaskStatus("processing");
  const ongoing = () => setFilterTaskStatus("processing");
  const completed = () => setFilterTaskStatus("completed");

  return (
    <div className="task-card">
      <div className="task-header">
        <p>My tasks</p>
      </div>

      <div className="task-tabs">
        {/* <span onClick={upcoming}>Upcoming</span> */}
        <span onClick={ongoing}>Ongoing</span>
        <span onClick={completed}>Completed</span>
      </div>

      <div className="create-task" onClick={() => setIsAdding(true)}>
        + Create task
      </div>

      <ul className="task-list">
        {isAdding && (
          <li>
            <input
              className="new-task"
              type="text"
              placeholder="Write a task name"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
              autoFocus
            />
            <input
              className="date-picker"
              type="date"
              value={taskDueDate}
              onChange={(e) => setTaskDueDate(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
            />
            <select
              name="project"
              id="projects"
              value={taskProject}
              onChange={(e) => setTaskProject(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
            >
              <option value="">Select Project</option>
              <option value="1">Project 1</option>
              <option value="2">Project 2</option>
            </select>
          </li>
        )}

        {tasks.length === 0 && !isAdding && (
          <p className="no-tasks-message">There are no current tasks.</p>
        )}

        <AnimatePresence mode="popLayout">
          {tasks.map((task) => (
            <motion.li
              key={task.id}
              layout  
              initial={{ opacity: 0, x: 50 }} 
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }} 
              transition={{ duration: 0.3 }}
              onClick={() => navigate("/tasks")}
              className={`task-item`}
            >
              <input
                type="checkbox"
                onClick={(e) => e.stopPropagation()} 
                onChange={() => completeTask(task.id, task.status)}
              />
              <span className="task-text">{task.name}</span>
              {task.project_id && (
                <span className="task-project">Project {task.project_id}</span>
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
