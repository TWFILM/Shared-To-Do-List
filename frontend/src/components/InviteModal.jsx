import { useState, useEffect } from "react";
import { Modal, Button, Form, DropdownButton, Dropdown } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../static/InviteModal.css";

function InviteModal({
  show,
  onHide,
  members,
  setMembers,
  addMember,
  projectId,
  userId
}) {
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [role, setRole] = useState("editor");
  const [peopleList, setPeopleList] = useState([]); // Store users from API

  // Fetch all users when modal opens
  useEffect(() => {
    if (show) {
      fetchUsers();
      fetchProjectMembers();
    }
  }, [show]);

  const fetchUsers = async () => {
    try {
        const response = await fetch("http://localhost:3000/api/users", {
            method: "GET",
            credentials: "include",
        });

        if (!response.ok) {
            throw new Error("Failed to fetch users.");
        }

        const users = await response.json();
        // console.log("Fetched Users:", users);
        // console.log(userId);
        const filteredUsers = users.filter(user => user.id !== userId);
        // console.log("filter", filteredUsers);
        setPeopleList(filteredUsers);
    } catch (error) {
        console.error("Error fetching users:", error);
    }
  };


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

  const handleInvite = async () => {
    if (!selectedPerson) return;

    const existingMemberIndex = members.findIndex(
      (member) => member.user_id === selectedPerson.id,
    );

    const requestData = {
      user_id: selectedPerson.id,
      project_id: parseInt(projectId),
      role: role,
    };

    try {
      let response;
      if (existingMemberIndex !== -1) {
        // Update the role (PATCH)
        response = await fetch(
          "http://localhost:3000/api/projects/add_member",
          {
            method: "POST", // The backend will check and update role if needed
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(requestData),
          },
        );

        if (!response.ok) {
          throw new Error("Failed to update member role.");
        }

        // Update the role in the members list without duplicating
        setMembers((prevMembers) =>
          prevMembers.map((member, index) =>
            index === existingMemberIndex ? { ...member, role } : member,
          ),
        );
      } else {
        // Add a new member (POST)
        response = await fetch(
          "http://localhost:3000/api/projects/add_member",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(requestData),
          },
        );

        if (!response.ok) {
          throw new Error("Failed to add member.");
        }

        const data = await response.json();
        setMembers((prevMembers) => [
          ...prevMembers,
          { ...selectedPerson, role },
        ]);
      }
      
      await fetchProjectMembers();
      setSelectedPerson(null);
    } catch (error) {
      console.error("Error updating project members:", error);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    const requestData = {
      user_id: userId,
      project_id: parseInt(projectId),
      role: newRole,
    };

    try {
      const response = await fetch(
        "http://localhost:3000/api/projects/add_member",
        {
          method: "POST", // Still using POST; the backend will update if the user exists
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestData),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to update role.");
      }

      setMembers((prevMembers) =>
        prevMembers.map((member) =>
          member.user_id === userId ? { ...member, role: newRole } : member,
        ),
      );
    } catch (error) {
      console.error("Error updating role:", error);
    }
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
              title={
                selectedPerson ? selectedPerson.username : "Select a person..."
              }
              className="people-dropdown"
            >
              {peopleList.map((person) => (
                <Dropdown.Item
                  key={person.id}
                  onClick={() => setSelectedPerson(person)}
                >
                  <strong>{person.username}</strong> <br />
                  <small>{person.email}</small>
                </Dropdown.Item>
              ))}
            </DropdownButton>

            <DropdownButton title={role} className="role-dropdown">
              <Dropdown.Item onClick={() => setRole("editor")}>
                Editor
              </Dropdown.Item>
              <Dropdown.Item onClick={() => setRole("viewer")}>
                Viewer
              </Dropdown.Item>
            </DropdownButton>
          </div>
        </Form>

        <h5 className="mt-3">Project Members</h5>
        <ul className="list-group">
          {members.map((member, index) => (
            <li
              key={index}
              className="list-group-item d-flex justify-content-between align-items-center"
            >
              <div>
                <strong>{member.username}</strong> <br />
                <small>{member.email}</small>
              </div>
              <DropdownButton
                title={member.role}
                className="role-dropdown"
                onSelect={(eventKey) =>
                  handleRoleChange(member.user_id, eventKey)
                }
                disabled={member.role === "admin"}
              >
                <Dropdown.Item eventKey="editor">Editor</Dropdown.Item>
                <Dropdown.Item eventKey="viewer">Viewer</Dropdown.Item>
              </DropdownButton>
            </li>
          ))}
        </ul>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
        <Button
          variant="primary"
          onClick={handleInvite}
          disabled={!selectedPerson}
        >
          Invite
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default InviteModal;

