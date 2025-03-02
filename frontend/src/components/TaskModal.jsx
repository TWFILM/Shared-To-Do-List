import { useState, useEffect, useRef } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../static/TaskModal.css";

function TaskModal({ show, onHide, task, onSave }) {
  const [taskName, setTaskName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [selectedProject, setSelectedProject] = useState(""); 
  const [availableCollaborators, setAvailableCollaborators] = useState([]);
  const [collaborators, setCollaborators] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // ✅ Hardcoded Projects and Members
  const projectData = {
    "Project Alpha": [
      { id: "1", name: "Alice", email: "alice@example.com", avatar: "https://i.pravatar.cc/40?img=1" },
      { id: "2", name: "Bob", email: "bob@example.com", avatar: "https://i.pravatar.cc/40?img=2" }
    ],
    "Project Beta": [
      { id: "3", name: "Charlie", email: "charlie@example.com", avatar: "https://i.pravatar.cc/40?img=3" },
      { id: "4", name: "David", email: "david@example.com", avatar: "https://i.pravatar.cc/40?img=4" }
    ],
    "Project Gamma": [
      { id: "5", name: "Eve", email: "eve@example.com", avatar: "https://i.pravatar.cc/40?img=5" }
    ]
  };
  const projectList = Object.keys(projectData);

  useEffect(() => {
    if (task) {
      setTaskName(task.name || "");
      setDueDate(task.due_date?.split("T")[0] || "");
      setDescription(task.description || "");
      setIsCompleted(task.status === "completed");
      setSelectedProject(task.project || "");
      setCollaborators(task.collaborators || []);
    }
  }, [task]);

  // ✅ อัปเดตรายชื่อ Collaborators ตามโปรเจคที่เลือก
  useEffect(() => {
    if (selectedProject) {
      setAvailableCollaborators(projectData[selectedProject] || []);
      setCollaborators([]); // Reset when project changes
    } else {
      setAvailableCollaborators([]);
      setCollaborators([]);
    }
  }, [selectedProject]);

  const handleSave = () => {
    const updatedTask = {
      ...task,
      name: taskName,
      due_date: dueDate,
      description,
      status: isCompleted ? "completed" : " ",
      collaborators,
      project: selectedProject
    };
    onSave(updatedTask);
    onHide();
  };

  const addCollaborator = (email) => {
    setCollaborators([...collaborators, email]);
    setShowDropdown(false);
  };

  const removeCollaborator = (email) => {
    setCollaborators(collaborators.filter(a => a !== email));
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

        {/* Collaborators Dropdown - แสดงเฉพาะเมื่อเลือกโปรเจคแล้ว */}
        {selectedProject && (
          <div className="task-section-container" style={{ position: "relative" }}>
            <label>Collaborators</label>
            <div className="custom-assignee-dropdown" onClick={() => setShowDropdown(!showDropdown)}>
              <div className="selected-assignees-container">
                {collaborators.length > 0 ? 
                  collaborators.map(email => {
                    const member = availableCollaborators.find(m => m.email === email);
                    return member ? (
                      <div key={member.email} className="selected-assignee">
                        <img src={member.avatar} alt={member.name} className="assignee-avatar" />
                        <span>{member.name}</span>
                        <button className="remove-assignee-btn" onClick={() => removeCollaborator(member.email)}>✖</button>
                      </div>
                    ) : null;
                  })
                : <span className="placeholder-text">Select collaborators</span>}
              </div>
            </div>

            {showDropdown && (
              <div ref={dropdownRef} className="assignee-dropdown-list">
                {availableCollaborators
                  .filter(member => !collaborators.includes(member.email))
                  .map(member => (
                  <div 
                    key={member.email} 
                    className="assignee-option"
                    onClick={() => addCollaborator(member.email)}
                  >
                    <img src={member.avatar} alt={member.name} className="assignee-avatar" />
                    <span>{member.name} ({member.email})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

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
