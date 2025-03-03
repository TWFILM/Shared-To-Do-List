import { useParams, useLocation } from "react-router-dom";
import '../static/ProjectDetails.css';
import InviteModal from '../components/InviteModal';
import { useState, useEffect, useRef } from "react";
import TaskModal from "../components/TaskModal";
import OverviewModal from "../components/OverviewModal";

function ProjectDetails({ isSidebarOpen }) {
    const { id } = useParams(); // Project ID
    const location = useLocation();
    
    const projectName = location.state?.name || "Unknown Project";
    const [projectDescription, setProjectDescription] = useState(location.state?.description || "No description available.");
    
    const [tasks, setTasks] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [taskInput, setTaskInput] = useState('');
    const [taskAssignee, setTaskAssignee] = useState('');
    const [taskDueDate, setTaskDueDate] = useState('');
    const [completedTask, setCompletedTask] = useState(null);
    const [selectedTask, setSelectedTask] = useState(null);
    const [modalShow, setModalShow] = useState(false);
    const [isOverviewOpen, setIsOverviewOpen] = useState(false);
    const taskRef = useRef(null);

    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [members, setMembers] = useState([]);

    console.log(members);
    console.log(tasks)

    useEffect(() => {
        document.title = `My Project - ${projectName}`;
        fetchTasks(); // Fetch tasks when component mounts
    }, [id]); // Re-run when `id` (project_id) changes

    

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

    

    // ✅ Fetch tasks from API
    const fetchTasks = async () => {
        try {
            const response = await fetch(`http://localhost:3000/api/tasks?project_id=${id}`, {
                method: "GET",
                credentials: "include",
            });

            if (!response.ok) throw new Error("Failed to fetch tasks.");

            const data = await response.json();
            setTasks(data.results || []);
        } catch (error) {
            console.error("Error fetching tasks:", error);
        }
    };

    const addTask = async () => {
        if (taskInput.trim() !== '') {
            const newTask = {
                name: taskInput,
                status: "processing",
                due_date: taskDueDate ? new Date(taskDueDate).toISOString() : null,
                project_id: parseInt(id), // Ensure project_id is sent correctly
            };

            try {
                const response = await fetch("http://localhost:3000/api/tasks", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify(newTask),
                });

                if (!response.ok) throw new Error("Failed to create task.");

                fetchTasks(); // Refresh tasks after adding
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

            fetchTasks(); // Refresh tasks after update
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
            
            fetchTasks(); // Refresh tasks
        } catch (error) {
            console.error("Error updating task:", error);
        }
    };

    return (
        <div className={`projectDetails-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <div className="container">
                <div className="project-header">
                    <div className="project-title">
                        <h1>{projectName}</h1> <span className="sep">|</span>
                        <span className="overview" onClick={() => setIsOverviewOpen(true)}>Overview</span>
                    </div>
                    <div className="header-actions">
                        <div className="add-task-proj" onClick={() => setIsAdding(true)}>+ Add task</div> 
                        <div className="invite-btn" onClick={() => setIsInviteOpen(true)}>+ Invite</div>
                    </div>
                </div>

                <div className="project-content">
                    <div className="task-section">
                        <table className="task-table">
                            <thead className="table-head">
                                <tr>
                                    <th>Task Name</th>
                                    <th>Assignee</th>
                                    <th>Due Date</th>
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
                                            <select
                                                className="dropdown-assign"
                                                value={taskAssignee}
                                                onChange={(e) => setTaskAssignee(e.target.value)}
                                            >
                                                <option value="">Assign to...</option>
                                                {members.map((member) => (
                                                    <option key={member.id} value={member.username}>
                                                        {member.username}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td>
                                            <input
                                                type="date"
                                                value={taskDueDate}
                                                onChange={(e) => setTaskDueDate(e.target.value)}
                                                onKeyDown={(e) => e.key === "Enter" && addTask()}
                                            />
                                        </td>
                                    </tr>
                                )}

                                {tasks.map(task => (
                                    <tr key={task.id}>
                                        <td onClick={() => { setSelectedTask(task); setModalShow(true); }}>
                                            <input
                                                type="checkbox"
                                                checked={task.status === "completed"}
                                                onChange={() => completeTask(task.id, task.status)}
                                            />
                                            <span className="task-proj-name">{task.name}</span>
                                        </td>
                                        <td>{task.assignee || "N/A"}</td>
                                        <td>{task.due_date ? task.due_date.split("T")[0] : "N/A"}</td>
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
