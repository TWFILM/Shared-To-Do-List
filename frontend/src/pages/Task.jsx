import '../static/Task.css';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function Task({ isSidebarOpen }) {
    const [tasks, setTasks] = useState([
        { id: 1, name: "Build the first AGI", completed: false, dueDate: "2025-02-05", collaborator: "John Doe", project: "SMI" },
        { id: 2, name: "Initiate construction A plan", completed: false, dueDate: "2025-02-05", collaborator: "John Doe", project: "SMI" }
    ]);

    const [taskInput, setTaskInput] = useState('');
    const [taskDueDate, setTaskDueDate] = useState('');
    const [taskProject, setTaskProject] = useState('');
    const [taskCollaborator, setTaskCollaborator] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    // const [newlyAddedTaskId, setNewlyAddedTaskId] = useState(null);

 

    const completeTask = (taskId) => {
        setTasks((prevTasks) =>
            prevTasks.map(task =>
                task.id === taskId ? { ...task, completed: !task.completed } : task
            )
        );

     
        setTimeout(() => {
            setTasks((prevTasks) => prevTasks.filter(task => task.id !== taskId));
        }, 600); 
    };

    const addTask = () => {
        if (taskInput.trim() !== '') {
          const newTask = {
            id: tasks.length + 1,
            name: taskInput,
            completed: false,
            dueDate: taskDueDate,
            collaborator: taskCollaborator,
            project: taskProject
          };
          setTasks((prevTasks) => [newTask, ...prevTasks]);
          setTaskInput('');
          setTaskDueDate('');
          setTaskCollaborator('');
          // setTaskProject('');
        //   setNewlyAddedTaskId(newTask.id);
        }
        setIsAdding(false);
    };

  
    const startAddingTask = () => {
      setIsAdding(true);
    };

    return (
        <div className={`task-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <div className="container">
                <h1>My task</h1>
                <div className="add-task-btn" onClick={startAddingTask}>+ Add task</div>

                <div className="bg-page">
                    <table className="task-table">
                        <thead>
                            <tr className='topic'>
                                <th>Task name</th>
                                <th>Due date</th>
                                <th>Collaborators</th>
                                <th>Projects</th>
                            </tr>
                        </thead>
                        <tbody>
                            { isAdding && (
                                <tr className='new-task-row'>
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
                                        <input  
                                            className="collaborator-task"
                                            type="text"
                                            placeholder="Add a collborator"
                                            value={taskCollaborator}
                                            onChange={(e) => setTaskCollaborator(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && addTask()}
                                        />
                                    </td>

                                    <td>
                                        <select 
                                            className="project-task"
                                            value = {taskProject}
                                            onKeyDown={(e) => e.key === "Enter" && addTask()}
                                            onChange={(e) => setTaskProject(e.target.value)}
                                        >
                                            <option value="project1">project1</option>
                                            <option value="project2">project2</option>
                                            <option value="project3">project3</option>
                                        </select> 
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
                                        className={`${task.completed ? "task-completed" : ""}`}
                                    >
                                        <td>
                                            <input
                                                type="checkbox"
                                                checked={task.completed}
                                                onChange={() => completeTask(task.id)}
                                            />
                                            {task.name}
                                        </td>
                                        <td>{task.dueDate}</td>
                                        <td>{task.collaborator}</td>
                                        <td>
                                            <span className="project-badge">
                                                {task.project}
                                            </span>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Task;
