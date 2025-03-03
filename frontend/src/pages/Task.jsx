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
    const [adminProjects, setAdminProjects] = useState([]);
    const [userId, setUserId] = useState(null);
    const taskRef = useRef(null);
    const [projects, setProjects] = useState([]);
    const [selectedCollaborators, setSelectedCollaborators] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    const [collaborators, setCollaborators] = useState([]);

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
        fetchUser();
        fetchProjects();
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

    const fetchUser = async () => {    
        try {
            const response = await fetch("http://localhost:3000/api/user", {
                method: "GET",
                credentials: "include",
            });
            const data = await response.json();

            if (data && data.id) {
                setUserId(data.id);
                await fetchAdminProjects(data.id); // Fetch projects after userId is set
            }
        } catch (error) {
            console.error("Error getting user:", error);
        }
    };

    const fetchAdminProjects = async (userId) => {
        try {
            const response = await fetch(`http://localhost:3000/api/project_user?user_id=${userId}`, {
                method: "GET",
                credentials: "include",
            });
            const data = await response.json();
            const adminProjectIds = data.results
                ?.filter(project => project.role === "admin")
                .map(project => project.project_id) || [];
            fetchProjectNames(adminProjectIds); 
        } catch (error) {
            console.error("Error fetching admin projects:", error);
        }
    };

    const fetchProjectNames = async (adminProjectIds) => {
        try {
            const response = await fetch("http://localhost:3000/api/projects/user", {
                method: "GET",
                credentials: "include",
            });

            const data = await response.json();
            const allProjects = data.results || [];
            // console.log(adminProjectIds)
            const adminProjectsWithNames = allProjects
                .filter(proj => adminProjectIds.includes(proj.id))
                .map(proj => ({ project_id: proj.id, project_name: proj.name }));

            setAdminProjects(adminProjectsWithNames);
            // console.log("admin",adminProjects)
        } catch (error) {
            console.error("Error fetching project names:", error);
        }
    };

    const fetchProjectMembers = async (projectId) => {
        // console.log(projectId);
        // if (!projectId || projectId === "N/A") {
        //     setCollaborators([]); // Clear if no project is selected
        //     return;
        // }
    
        try {
            // Fetch project members
            const membersResponse = await fetch(
                `http://localhost:3000/api/project_user?project_id=${projectId}`,
                {
                    method: "GET",
                    credentials: "include",
                }
            );
    
            if (!membersResponse.ok) {
                throw new Error("Failed to fetch project members.");
            }
    
            const membersData = await membersResponse.json();
            const filterdMembers = membersData.results.filter( (member) => member.user_id !== userId);
            // Fetch all users
            const usersResponse = await fetch("http://localhost:3000/api/users", {
                method: "GET",
                credentials: "include",
            });
    
            if (!usersResponse.ok) {
                throw new Error("Failed to fetch users.");
            }
    
            const usersData = await usersResponse.json();
            // Merge user details with project members list
            const updatedCollaborators = filterdMembers.map((member) => {
                const userDetails = usersData.find(
                    (user) => user.id === member.user_id
                );
                return {
                    id: member.user_id,
                    name: userDetails ? userDetails.username : "Unknown User",
                    email: userDetails ? userDetails.email : "Unknown Email",
                };
            });
    
            setCollaborators(updatedCollaborators);
        } catch (error) {
            console.error("Error fetching project members:", error);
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
            fetchTasks();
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
                due_date: taskDueDate ? new Date(taskDueDate).toISOString() : null,
                project_id: taskProject !== "N/A" ? parseInt(taskProject) : null,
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
    
                const taskData = await response.json();
                // console.log("data",taskData)
                const taskId = taskData.results.id; // Get the created task ID
                // Assign multiple collaborators to the task
                if (taskCollaborator.length > 0) {
                    await assignCollaborators(taskId, taskCollaborator);
                }
    
                await fetchTasks(); // Refresh task list after adding
            } catch (error) {
                console.error("Error adding task:", error);
            } finally {
                setTaskInput('');
                setTaskDueDate('');
                setTaskProject('');
                setTaskCollaborator([]);
                setSelectedCollaborators([]); // Clear selection
                setIsAdding(false);
            }
        }
    };    

    const assignCollaborators = async (taskId, collaboratorIds) => {
        try {
            console.log("Sending collaborators:", collaboratorIds); // Debugging
    
            const response = await fetch("http://localhost:3000/api/tasks/assign-collaborators", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    task_id: parseInt(taskId), // Ensure task_id is a number
                    collaborator_ids: collaboratorIds.map(id => parseInt(id)), // Ensure all IDs are numbers
                }),
            });
    
            const responseData = await response.json();
            console.log("Response:", responseData); // Debugging
    
            if (!response.ok) {
                throw new Error(responseData.message || "Failed to assign collaborators.");
            }
    
            console.log("✅ Collaborators assigned successfully.");
        } catch (error) {
            console.error("❌ Error assigning collaborators:", error);
        }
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

    const getProjectName = (projectId) => {
        const project = projects.find((p) => p.id === projectId);
        return project ? project.name : null;
    };

    const addCollaborator = (userId) => {
        if (!selectedCollaborators.includes(userId)) {
            setSelectedCollaborators([...selectedCollaborators, userId]);
        }
    };
    
    const removeCollaborator = (userId) => {
        setSelectedCollaborators(selectedCollaborators.filter(id => id !== userId));
    };
    
    
    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        }
    
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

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
                                <th>Status</th>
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
                                        <span className="status-badge status-processing">Processing</span> {/* กำหนดค่าเริ่มต้นเป็น Processing เท่านั้น */}
                                    </td>

                                    <td>
                                        <select 
                                            className="project-task"
                                            value={taskProject}
                                            onChange={(e) => {
                                                setTaskProject(e.target.value);
                                                fetchProjectMembers(e.target.value);
                                            }}
                                            onKeyDown={(e) => e.key === "Enter" && addTask()}
                                        >
                                            <option value="N/A">N/A</option>
                                            {adminProjects.map((project) => (
                                                <option key={project.project_id} value={project.project_id}>
                                                    {project.project_name}
                                                </option>
                                            ))}
                                        </select> 
                                    </td>

                                    <td>
                                        <div className="task-section-container" style={{ position: "relative" }}>
                                            <div className="custom-assignee-dropdown" onClick={() => setShowDropdown(!showDropdown)}>
                                                <div className="selected-assignees-container">
                                                    {selectedCollaborators.length > 0 ? 
                                                    selectedCollaborators.map(userId => {
                                                        const member = collaborators.find(m => m.id === userId);
                                                        return member ? (
                                                        <div key={member.id} className="selected-assignee">
                                                            <span>{member.name}</span>
                                                            <button 
                                                            className="remove-assignee-btn" 
                                                            onClick={(e) => {
                                                                e.stopPropagation(); // Prevent dropdown toggle
                                                                removeCollaborator(member.id);
                                                            }}
                                                            >✖</button>
                                                        </div>
                                                        ) : null;
                                                    })
                                                    : <span className="placeholder-text">Select collaborators</span>}
                                                </div>
                                            </div>

                                            {showDropdown && (
                                            <div ref={dropdownRef} className="assignee-dropdown-list">
                                                {collaborators
                                                .filter(member => !selectedCollaborators.includes(member.id))
                                                .map(member => (
                                                <div 
                                                    key={member.id} 
                                                    className="assignee-option"
                                                    onClick={() => addCollaborator(member.id)}
                                                >
                                                    <span>{member.name}</span>
                                                </div>
                                                ))}
                                            </div>
                                            )}
                                        </div>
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
                                        <td onClick={() => {
                                            setSelectedTask(task);
                                            setModalShow(true);
                                        }}>
                                            <input
                                                type="checkbox"
                                                checked={task.status === "completed"}
                                                onChange={() => completeTask(task.id, task.status)}
                                            />
                                            <span className="task-name-content">{task.name}</span>
                                        </td>

                                        <td><span>{task.due_date?.split("T")[0]}</span></td>

                                        <td>
                                            <span className={`status-badge ${task.status === "processing" ? "status-processing" 
                                                : task.status === "reviewing" ? "status-reviewing" 
                                                : "status-completed"}`}>
                                                {task.status === "processing" ? "Processing" 
                                                : task.status === "reviewing" ? "Reviewing" 
                                                : "Completed"}
                                            </span>
                                        </td>
                                        
                                        <td>

                                            <span className="project-badge">
                                                {getProjectName(task.project_id) || "N/A"}
                                            </span>
                                        </td>

                                        <td><span>{task.collaborator || "N/A"}</span></td>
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
                    onSave={handleUpdateTask} // ✅ Restored this!
                />
            </div>
        </div>
    );
}

export default Task;
