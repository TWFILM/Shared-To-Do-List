import { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../static/TaskModal.css";

function TaskModal({ show, onHide, task, onSave }) {
  const [taskName, setTaskName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (task) {
      setTaskName(task.name || "");
      setDueDate(task.due_date?.split("T")[0] || "");
      setDescription(task.description || "");
      setIsCompleted(task.status === "completed");
    }
  }, [task]);

  const handleSave = () => {
    const updatedTask = {
      ...task,
      name: taskName,
      due_date: dueDate,
      description,
      status: isCompleted ? "completed" : "not_started"
    };
    onSave(updatedTask);
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} centered className="custom-task-modal">
      <Modal.Body>
        {/* Mark Complete Checkbox */}
        <div className="task-header">
            <div 
                className={`mark-complete-btn ${isCompleted ? "completed" : ""}`}
                onClick={() => setIsCompleted(!isCompleted)}
            >
                ✔ {isCompleted ? "Completed" : "Mark complete"}
            </div>
        </div>

        {/* Task Name */}
        <Form.Control
          type="text"
          className="task-name-input"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
        />

        {/* Due Date & Projects */}
        <div className="task-info">
          <div className="task-section">
            <label>Due date</label>
            <div className="due-date">
              <Form.Control
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="task-section">
            <label>Projects</label>
            <button className="add-project-btn">Add to projects</button>
          </div>
        </div>

        {/* Description */}
        <Form.Group className="description-section">
          <Form.Label>Description</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            className="task-description"
            placeholder="What is this task about?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Form.Group>

        {/* Buttons */}
        <div className="task-buttons">
          <Button variant="secondary" onClick={onHide}>Close</Button>
          <Button variant="primary" onClick={handleSave}>Save Changes</Button>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default TaskModal;
