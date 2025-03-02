import { useParams, useLocation } from "react-router-dom";
import '../static/ProjectDetails.css';
import InviteModal from '../components/InviteModal';
import { useState, useEffect, useRef } from "react";
import TaskModal from "../components/TaskModal";
import OverviewModal from "../components/OverviewModal";

function ProjectDetails({ isSidebarOpen }) {
    const { id } = useParams();
    const location = useLocation();

    const projectName = location.state?.name || "Unknown Project";
    const [projectDescription, setProjectDescription] = useState(location.state?.description || "No description available.");
    const [isAdding, setIsAdding] = useState(false);
    const [taskInput, setTaskInput] = useState('');
    const [taskAssignee, setTaskAssignee] = useState('');
    const [taskDueDate, setTaskDueDate] = useState('');
    const [completedTask, setCompletedTask] = useState(null); // Track completed task
    const [selectedTask, setSelectedTask] = useState(null);
    const [modalShow, setModalShow] = useState(false);
    const [isOverviewOpen, setIsOverviewOpen] = useState(false);
    const taskRef = useRef(null);

    useEffect(() => {
        document.title = `My Project - ${projectName}`;
    }, [projectName])
    
    const [tasks, setTasks] = useState([
        { id: 1, name: "Design Homepage", assignee: "Alice", dueDate: "2025-03-05", completed: false },
        { id: 2, name: "Fix Login Issue", assignee: "Bob", dueDate: "2025-03-10", completed: false }
    ]);

    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [members, setMembers] = useState([]);

    const addMember = (newMember) => {
        setMembers((prev) => [...prev, newMember]);
    };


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


    
    const addTask = () => {
        if (taskInput.trim() !== '') {
            const newTask = {
                id: tasks.length + 1,
                name: taskInput,
                assignee: taskAssignee,
                dueDate: taskDueDate,
                completed: false,
            };
            setTasks((prevTasks) => [newTask, ...prevTasks]); // Add to top
            setTaskInput('');
            setTaskAssignee('');
            setTaskDueDate('');
            setIsAdding(false); // Hide input row after adding
        }
    };

    const completeTask = (taskId) => {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            setCompletedTask(task.name); // Show the popup with the task name
        }
    
        setTasks((prevTasks) =>
            prevTasks.map(task =>
                task.id === taskId ? { ...task, completed: !task.completed } : task
            )
        );
    
        // Keep the popup visible for 3 seconds, then hide 
        setTimeout(() => {
            setCompletedTask(null);
        }, 3000);
    
        // Remove task 
        // setTimeout(() => {
        //     setTasks((prevTasks) => prevTasks.filter(task => task.id !== taskId));
        // }, 600);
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
                                {/* Show Input Row when Adding */}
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
                                                type="text"
                                                placeholder="Assign to..."
                                                value={taskAssignee}
                                                onChange={(e) => setTaskAssignee(e.target.value)}
                                                onKeyDown={(e) => e.key === "Enter" && addTask()}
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
                                    </tr>
                                )}

                                {/* Existing Tasks */}
                                {tasks.map(task => (
                                    <tr key={task.id}>
                                        <td onClick={(e) => {
                                            if (!e.target.closest("input[type='checkbox']")) {
                                                setSelectedTask(task);
                                                setModalShow(true);
                                            }
                                        }}>
                                            <input
                                                type="checkbox"
                                                checked={task.completed}
                                                onChange={() => completeTask(task.id)}
                                            />
                                            <span className="task-proj-name">{task.name}</span> {/* Apply class here */}
                                        </td>
                                        <td>{task.assignee}</td>
                                        <td>{task.dueDate}</td>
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
                {/* Popup Notification */}
                    {completedTask && (
                        <div className="task-popup">
                            ✅ Completed: <strong>{completedTask}</strong>
                        </div>
                    )}
                 {/* Invite Modal */}
                 <InviteModal 
                    show={isInviteOpen} 
                    onHide={() => setIsInviteOpen(false)} 
                    members={members} 
                    setMembers={setMembers}
                    addMember={addMember}
                    projectId={id} // Ensure this is passed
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
