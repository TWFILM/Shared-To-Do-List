import { useState } from "react";
import { Modal, Button, Form, DropdownButton, Dropdown } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../static/InviteModal.css";

function InviteModal({ show, onHide, members, setMembers, addMember }) {
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [role, setRole] = useState("Editor");

  // List of made-up people
  const peopleList = [
    { name: "John Doe", email: "john@example.com" },
    { name: "Jane Smith", email: "jane@example.com" },
    { name: "Michael Lee", email: "michael@example.com" },
    { name: "Emily Davis", email: "emily@example.com" },
    { name: "David Brown", email: "david@example.com" }
  ];

  const handleInvite = () => {
    if (!selectedPerson) return;
    addMember({ name: selectedPerson.name, email: selectedPerson.email, role });
    setSelectedPerson(null);
  };

  const updateMemberRole = (email, newRole) => {
    setMembers((prevMembers) =>
      prevMembers.map((member) =>
        member.email === email ? { ...member, role: newRole } : member
      )
    );
  };

  return (
    <Modal show={show} onHide={onHide} centered className="custom-modal">
      <Modal.Header closeButton>
        <Modal.Title>Invite Members</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <div className="invite-select-container">
            <DropdownButton
              title={selectedPerson ? selectedPerson.name : "Select a person..."}
              className="people-dropdown"
            >
              {peopleList.map((person, index) => (
                <Dropdown.Item key={index} onClick={() => setSelectedPerson(person)}>
                  {person.name}
                </Dropdown.Item>
              ))}
            </DropdownButton>

            <DropdownButton title={role} className="role-dropdown">
              <Dropdown.Item onClick={() => setRole("Editor")}>Editor</Dropdown.Item>
              <Dropdown.Item onClick={() => setRole("Viewer")}>Viewer</Dropdown.Item>
            </DropdownButton>
          </div>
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
            <DropdownButton
              title={member.role}
              className="role-dropdown"
              onSelect={(eventKey) => updateMemberRole(member.email, eventKey)}
            >
              <Dropdown.Item eventKey="Editor">Editor</Dropdown.Item>
              <Dropdown.Item eventKey="Viewer">Viewer</Dropdown.Item>
            </DropdownButton>
          </li>
        ))}
      </ul>

      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Close</Button>
        <Button variant="primary" onClick={handleInvite} disabled={!selectedPerson}> { /*if selectedPerson is NULL the button is disabled */}
          Invite
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default InviteModal;
