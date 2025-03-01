import { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../static/OverviewModal.css";

function OverviewModal({ show, onHide, projectDescription, setProjectDescription, members }) {
  const [editedDescription, setEditedDescription] = useState(projectDescription);
  

  const handleSave = () => {
    setProjectDescription(editedDescription);
    onHide(); // Close the modal after saving
  };

  return (
    <Modal show={show} onHide={onHide} centered className="overview-modal">
      <Modal.Header closeButton>
        <Modal.Title>Project Overview</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Project Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Enter project details"
              value={editedDescription}
              onChange={(e) => setEditedDescription(e.target.value)}
            />
          </Form.Group>
        </Form>

        <h5 className="mt-3">Project Members</h5>
        <ul className="list-group">
            {members.map((member, index) => (
                <li key={index} className="list-group-item d-flex align-items-center">
                {/* Avatar Image */}
                    <img
                        src={`https://i.pravatar.cc/40?img=${index + 1}`} 
                        alt="Member Avatar"
                        className="member-avatar"
                    />
                    
                    <div className="member-info">
                        <strong>{member.name}</strong> <br />
                        <small>{member.email}</small>
                    </div>
                    <span className="member-role">{member.role}</span>
                </li>
            ))}
        </ul>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Close</Button>
        <Button variant="primary" onClick={handleSave}>Save</Button>
      </Modal.Footer>
    </Modal>
  );
}

export default OverviewModal;
