import { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../static/ProjectModal.css";

function ProjectModal({ show, onHide, onSave }) {
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");

  const handleSave = () => {
    if (projectName.trim() === "") return;

    onSave({ name: projectName, icon: "📄" });

    setProjectName("");
    setDescription("");
    
    console.log("Project Name:", projectName);
    console.log("Description:", description);
    onHide(); // Close modal after saving
  };

  return (
    <Modal show={show} onHide={onHide} centered className="custom-modal">
      <Modal.Header closeButton>
        <Modal.Title>Create New Project</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          {/* Project Name Input */}
          <Form.Group className="mb-3">
            <Form.Label>Project Name</Form.Label>
            <Form.Control 
              type="text" 
              placeholder="Enter project name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
          </Form.Group>

          {/* Project Description Input */}
          <Form.Group className="mb-3">
            <Form.Label>Project Description</Form.Label>
            <Form.Control 
              as="textarea"
              rows={3} 
              placeholder="Enter project details"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Close</Button>
        <Button variant="primary" onClick={handleSave}>Save Project</Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ProjectModal;
