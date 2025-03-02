import '../static/Task.css';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TaskModal from "../components/TaskModal";

function Task({ isSidebarOpen }) {
    const [tasks, setTasks] = useState([]);
    const [taskInput, setTaskInput] = useState('');
    const [taskDueDate, setTaskDueDate] = useState('');
    const [taskProject, setTaskProject] = useState('');
    const [taskCollaborator, setTaskCollaborator] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [modalShow, setModalShow] = useState(false);
    const taskRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (taskRef.current && !taskRef.current.contains(event.target)) {
                setIsAdding(false);
            }
        }

        if (isAdding) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isAdding]);

    useEffect(() => {
        fetchTasks();
        document.title = "Todo-List - My Task";
    }, []);

    const fetchTasks = async () => {
        try {
            const response = await fetch("http://localhost:3000/api/tasks/user", {
                method: "GET",
                credentials: "include",
            });
            const data = await response.json();
            setTasks(data.results || []);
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
            }
            fetchTasks();  // Refresh tasks after update
        } catch (error) {
            console.error("Error updating task:", error);
        }
    };

    const addTask = async () => {
        if (taskInput.trim() !== '') {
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

                await fetchTasks(); // Refresh tasks after adding
            } catch (error) {
                console.error("Error adding task:", error);
            } finally {
                setTaskInput('');
                setTaskDueDate('');
            }
        }
        setIsAdding(false);
    };

    const handleUpdateTask = (updatedTask) => {
        setTasks((prevTasks) =>
            prevTasks.map((task) =>
                task.id === updatedTask.id ? { ...task, ...updatedTask } : task
            )
        );

        if (updatedTask.status === "completed") {
            completeTask(updatedTask.id, updatedTask.status);
        }
    };

    return (
        <div className={`task-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <div className="container">
                <h1>My task</h1>
                <div className="add-task-btn" onClick={() => setIsAdding(true)}>+ Add task</div>

                <div className="bg-page">
                    <table className="task-table">
                        <thead>
                            <tr className='topic'>
                                <th>Task name</th>
                                <th>Due date</th>
                                <th>Projects</th>
                                <th>Collaborators</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isAdding && (
                                <tr className='new-task-row' ref={taskRef}>
                                    <td>
                                        <input  
                                            className='name-task'
                                            type="text"
                                            placeholder="Write a task name"
                                            value={taskInput}
                                            onChange={(e) => setTaskInput(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && addTask()}
                                        />
                                    </td>
                                    <td>
                                        <input 
                                            className="date-picker-task"
                                            type="date"
                                            value={taskDueDate}
                                            onChange={(e) => setTaskDueDate(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && addTask()}
                                        />
                                    </td>
                                    <td>
                                        <select 
                                            className="project-task"
                                            value={taskProject}
                                            onChange={(e) => setTaskProject(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && addTask()}
                                        >   <option value="N/A">N/A</option>
                                            <option value="project1">Project 1</option>
                                            <option value="project2">Project 2</option>
                                            <option value="project3">Project 3</option>
                                        </select> 
                                    </td>
                                    <td>
                                        <input  
                                            className="collaborator-task"
                                            type="text"
                                            placeholder="Add a collaborator"
                                            value={taskCollaborator}
                                            onChange={(e) => setTaskCollaborator(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && addTask()}
                                        />
                                    </td>
                                </tr>
                            )}
                            <AnimatePresence>
                                {tasks.map((task) => (
                                    <motion.tr
                                        key={task.id}
                                        initial={{ opacity: 1, y: 0 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: 50 }} 
                                        transition={{ duration: 0.3 }}
                                    >
                                        <td className="task-name-cell" onClick={(e) => {
                                            if (!e.target.closest("input[type='checkbox']")) {
                                                setSelectedTask(task);
                                                setModalShow(true);
                                            }
                                        }}>
                                            <div className="task-name-wrapper">
                                                <input
                                                    type="checkbox"
                                                    checked={task.status === "completed"}
                                                    onChange={() => completeTask(task.id, task.status)}
                                                />
                                                <div className="task-name-content">
                                                    {task.name}
                                                </div>
                                            </div>
                                        </td>
                                        <td>{task.due_date?.split("T")[0]}</td>
                                        <td>{task.collaborator || "N/A"}</td>
                                        <td>
                                            <span className="project-badge">
                                                {task.project_id || "N/A"}
                                            </span>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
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
        </div>
    );
}

export default Task;