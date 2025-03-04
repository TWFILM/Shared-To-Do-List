import { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../static/OverviewModal.css";

function OverviewModal({
  show,
  onHide,
  projectId,
  projectDescription,
  setProjectDescription,
  members,
  setMembers
}) {
  const [editedDescription, setEditedDescription] = useState(projectDescription);

  // Ensure the description updates correctly when the modal opens
  useEffect(() => {
    // console.log("🚀 Modal Opened! Checking project description:", projectDescription);
    if (show) {
        setEditedDescription(projectDescription || ""); // ✅ Ensures empty values are handled
        fetchProjectMembers();
    } 
  }, [show]);

  const fetchProjectMembers = async () => {
    try {
      // Fetch project members
      const membersResponse = await fetch(
        `http://localhost:3000/api/project_user?project_id=${projectId}`,
        {
          method: "GET",
          credentials: "include",
        },
      );

      if (!membersResponse.ok) {
        throw new Error("Failed to fetch project members.");
      }

      const membersData = await membersResponse.json();

      // Fetch all users
      const usersResponse = await fetch("http://localhost:3000/api/users", {
        method: "GET",
        credentials: "include",
      });

      if (!usersResponse.ok) {
        throw new Error("Failed to fetch users.");
      }

      const usersData = await usersResponse.json();

      // Merge user details with members list
      const updatedMembers = membersData.results.map((member) => {
        const userDetails = usersData.find(
          (user) => user.id === member.user_id,
        );
        return {
          ...member,
          username: userDetails ? userDetails.username : "Unknown User",
          email: userDetails ? userDetails.email : "Unknown Email",
        };
      });

      setMembers(updatedMembers);
    } catch (error) {
      console.error("Error fetching project members:", error);
    }
  };

  const handleSave = async () => {
    // console.log("id",id);
    // console.log(editedDescription);
    try {
        const response = await fetch("http://localhost:3000/api/projects", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ id: parseInt(projectId), description: editedDescription }),
        });

        if (!response.ok) throw new Error("Failed to update project description");
        setProjectDescription(editedDescription);
        // setEditedDescription(editedDescription); // ✅ Update UI after successful request
        onHide(); // ✅ Close the modal
    } catch (error) {
        console.error("❌ Error updating project description:", error);
    }
  };


  return (
    <Modal show={show} onHide={onHide} centered className="overview-modal">
      <Modal.Header closeButton>
        <Modal.Title>Project Overview</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="des-input mb-3">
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
          {/* {Array.isArray(members) && members.length > 0 ? ( */}
          {/* {console.log(members)} */}
          {members.map((member,index) => (
              <li
                key={index}
                className="list-group-item d-flex justify-content-between align-items-center"              
              >
                <div className="member-info">
                  <strong>{member.username}</strong> <br />
                  <small>{member.email}</small>
                </div>
                <span className="member-role">{member.role}</span>
              </li>
            ))
          // ) : (
          //   <p>No members assigned yet.</p>
        }
        </ul>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
        <Button variant="primary" onClick={handleSave}>
          Save
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default OverviewModal;
