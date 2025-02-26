import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../static/Card.css';
import '../static/Taskcard.css';

const TaskCard = () => {
  const [tasks, setTasks] = useState([
    { id: 1, text: "55544444444", completed: false, dueDate: null, project: null},
    { id: 2, text: "55544444444", completed: false, dueDate: null, project: null},
    { id: 3, text: "55544444444", completed: false, dueDate: null, project: null},
    { id: 4, text: "55544444444", completed: false, dueDate: null, project: null}
  ]);

  const [taskInput, setTaskInput] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskProject, setTaskProject] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newlyAddedTaskId, setNewlyAddedTaskId] = useState(null);

  
 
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

  const startAddingTask = () => {
    setIsAdding(true);
  };


  const addTask = () => {
    if (taskInput.trim() !== '') {
      const newTask = {
        id: tasks.length + 1,
        text: taskInput,
        completed: false,
        dueDate: taskDueDate,
        project: taskProject
      };
      setTasks((prevTasks) => [newTask, ...prevTasks]);
      setTaskInput('');
      setTaskDueDate('');
      // setTaskProject('');
      setNewlyAddedTaskId(newTask.id);
    }
    setIsAdding(false);
  };

  console.log(tasks);
  return (
    <div className="task-card">
      <div className="task-header">
        <p>My tasks</p>
      </div>

      <div className="task-tabs">
        <span>Upcoming</span>
        <span>Overdue</span>
        <span>Completed</span>
      </div>

      <div className="create-task" onClick={startAddingTask}>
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
              // onKeyDown={(e) => e.key === "Enter" && addTask()}
              onChange={(e) => setTaskDueDate(e.target.value)}
            />

            <select 
              name="project" id="projects"
              value = {taskProject}
              // onKeyDown={(e) => e.key === "Enter" && addTask()}
              onChange={(e) => setTaskProject(e.target.value)}
            >
              <option value="project1">project1</option>
              <option value="project2">project2</option>
              <option value="project3">project3</option>
            </select>
          </li>
        )}
        <AnimatePresence>
          {tasks.map((task) => (
            <motion.li
              key={task.id}
              initial={task.id === newlyAddedTaskId ? { opacity: 0, x: -20 } : false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
              className={`task-item ${task.completed ? "task-completed" : ""}`}
            >
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => completeTask(task.id)}
              />
              <span className="task-text">{task.text}</span>
              {task.project && <span className="task-project">{task.project}</span>}
              {task.dueDate && <span className="task-due-date">{task.dueDate}</span>}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
};

export default TaskCard;
