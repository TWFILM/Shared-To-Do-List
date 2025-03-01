import { useState, useEffect, useRef } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../static/TaskModal.css";

function TaskModal({ show, onHide, task, onSave }) {
  const [taskName, setTaskName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [assignees, setAssignees] = useState([]); 
  const [selectedProject, setSelectedProject] = useState(""); // ✅ เพิ่ม State สำหรับโปรเจค
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const projectMembers = [
    { id: "1", name: "Alice", email: "alice@example.com", avatar: "https://i.pravatar.cc/40?img=1" },
    { id: "2", name: "Bob", email: "bob@example.com", avatar: "https://i.pravatar.cc/40?img=2" },
    { id: "3", name: "Charlie", email: "charlie@example.com", avatar: "https://i.pravatar.cc/40?img=3" },
    { id: "4", name: "David", email: "david@example.com", avatar: "https://i.pravatar.cc/40?img=4" }
  ];

  const projectList = ["Project Alpha", "Project Beta", "Project Gamma", "Project Delta"]; // ✅ Mock Data

  useEffect(() => {
    if (task) {
      setTaskName(task.name || "");
      setDueDate(task.due_date?.split("T")[0] || "");
      setDescription(task.description || "");
      setIsCompleted(task.status === "completed");
      setAssignees(task.assignees || []);
      setSelectedProject(task.project || ""); // ✅ โหลดค่าโปรเจค
    }
  }, [task]);

  const handleSave = () => {
    const updatedTask = {
      ...task,
      name: taskName,
      due_date: dueDate,
      description,
      status: isCompleted ? "completed" : "not_started",
      assignees,
      project: selectedProject // ✅ บันทึกค่าโปรเจคที่เลือก
    };
    onSave(updatedTask);
    onHide();
  };

  const addAssignee = (email) => {
    setAssignees([...assignees, email]);
    setShowDropdown(false);
  };

  const removeAssignee = (email) => {
    setAssignees(assignees.filter(a => a !== email));
  };

  return (
    <Modal show={show} onHide={onHide} centered className="custom-task-modal">
      <Modal.Body>
        <div className="task-section-container">
          <div 
            className={`mark-complete-btn ${isCompleted ? "completed" : ""}`}
            onClick={() => setIsCompleted(!isCompleted)}
          >
            ✔ {isCompleted ? "Completed" : "Mark complete"}
          </div>
        </div>

        <div className="task-section-container">
          <Form.Control
            type="text"
            className="task-name-input"
            placeholder="Write a task name"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
          />
        </div>

        {/* Assignees Dropdown */}
        <div className="task-section-container" style={{ position: "relative" }}>
          <label>Assignees</label>
          <div className="custom-assignee-dropdown" onClick={() => setShowDropdown(!showDropdown)}>
            <div className="selected-assignees-container">
              {assignees.length > 0 ? 
                assignees.map(email => {
                  const member = projectMembers.find(m => m.email === email);
                  return member ? (
                    <div key={member.email} className="selected-assignee">
                      <img src={member.avatar} alt={member.name} className="assignee-avatar" />
                      <span>{member.name}</span>
                      <button className="remove-assignee-btn" onClick={() => removeAssignee(member.email)}>✖</button>
                    </div>
                  ) : null;
                })
              : <span className="placeholder-text">Select assignees</span>}
            </div>
          </div>

          {showDropdown && (
            <div ref={dropdownRef} className="assignee-dropdown-list">
              {projectMembers
                .filter(member => !assignees.includes(member.email))
                .map(member => (
                <div 
                  key={member.email} 
                  className="assignee-option"
                  onClick={() => addAssignee(member.email)}
                >
                  <img src={member.avatar} alt={member.name} className="assignee-avatar" />
                  <span>{member.name} ({member.email})</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Due Date & Project Selection */}
        <div className="task-section-container task-info">
          <div className="task-section">
            <label>Due date</label>
            <Form.Control
              type="date"
              className="due-date-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          
          <div className="task-section">
            <label>Project</label>
            <Form.Select 
              className="project-select" 
              value={selectedProject} 
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              <option value="">Select a project</option>
              {projectList.map((project, index) => (
                <option key={index} value={project}>{project}</option>
              ))}
            </Form.Select>
          </div>
        </div>

        <div className="task-section-container">
          <Form.Label>Description</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            className="task-description"
            placeholder="What is this task about?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="task-buttons">
          <Button variant="secondary" onClick={onHide}>Close</Button>
          <Button variant="primary" onClick={handleSave}>Save Changes</Button>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default TaskModal;
