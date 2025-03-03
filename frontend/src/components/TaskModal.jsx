import { useState, useEffect, useRef } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "../static/TaskModal.css";

function TaskModal({ show, onHide, task, onSave }) {
  const [taskName, setTaskName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("processing");
  const [selectedProject, setSelectedProject] = useState("");
  const [availableCollaborators, setAvailableCollaborators] = useState([]);
  const [collaborators, setCollaborators] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [projects, setProjects] = useState([]);
  const [adminProjects, setAdminProjects] = useState([]);
  const [userId, setUserId] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (show) {
      fetchUser();
      fetchProjects();
      if (task) {
        loadTaskDetails();
      }
    }
  }, [show, task]);

  useEffect(() => {
    if (selectedProject) {
      fetchProjectUser(selectedProject);
    } else {
      setAvailableCollaborators([]);
      setCollaborators([]);
    }
  }, [selectedProject]);

  const fetchUser = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/user", {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();

      if (data && data.id) {
        setUserId(data.id);
        fetchAdminProjects(data.id);
      }
    } catch (error) {
      console.error("Error getting user:", error);
    }
  };

  const fetchAdminProjects = async (userId) => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/project_user?user_id=${userId}`,
        {
          method: "GET",
          credentials: "include",
        },
      );
      const data = await response.json();

      const adminProjectIds =
        data.results
          ?.filter((project) => project.role === "admin")
          .map((project) => project.project_id) || [];

      setAdminProjects(adminProjectIds);
    } catch (error) {
      console.error("Error fetching admin projects:", error);
    }
  };

  const fetchProjectUser = async (projectId) => {
    try {
      const membersResponse = await fetch(
        `http://localhost:3000/api/project_user?project_id=${projectId}`,
        { method: "GET", credentials: "include" },
      );
      if (!membersResponse.ok)
        throw new Error("Failed to fetch project members.");
      const membersData = await membersResponse.json();
      // const data = await response.json();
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

      setAvailableCollaborators(updatedMembers);
    } catch (error) {
      console.error("Error fetching project members:", error);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/projects/user", {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch projects.");
      const data = await response.json();
      setProjects(data.results || []);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  const loadTaskDetails = () => {
    setTaskName(task.name || "");
    setDueDate(task.due_date ? task.due_date.split("T")[0] : "");
    setDescription(task.description || "");
    setStatus(task.status || "processing");
    setSelectedProject(task.project_id || null);
    setCollaborators(task.collaborators || []);
  };

  const isAdmin =
    selectedProject && adminProjects.includes(parseInt(selectedProject));

  const handleSave = async () => {
    console.log(selectedProject);
    const updatedTask = {
      id: task.id, // Use existing ID if updating
      project_id: parseInt(selectedProject),
      name: taskName,
      description: description,
      status: status,
      due_date: new Date(dueDate).toISOString(),
      // collaborators,
    };

    try {
      const response = await fetch("http://localhost:3000/api/tasks", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedTask),
      });

      if (!response.ok) throw new Error("Failed to save task.");

      // ✅ Assign collaborators in TaskUser table
      const collaboratorResponse = await fetch(
        "http://localhost:3000/api/tasks/assign_collaborators",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            task_id: task.id,
            collaborator_ids: collaborators, // List of user IDs
          }),
        },
      );

      if (!collaboratorResponse.ok)
        throw new Error("Failed to assign collaborators.");

      onSave(updatedTask);
      onHide();
    } catch (error) {
      console.error("Error saving task:", error);
    }
  };

  // ✅ Add & Remove Collaborators
  const addCollaborator = (userId) => {
    if (!collaborators.includes(userId)) {
      setCollaborators([...collaborators, userId]);
      setShowDropdown(false);
    }
  };

  const removeCollaborator = (userId) => {
    setCollaborators(collaborators.filter((id) => id !== userId));
  };

  return (
    <Modal show={show} onHide={onHide} centered className="custom-task-modal">
      <Modal.Body>
        {/* Task Name Input */}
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
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </Form.Select>
          </div>

          <div className="task-section">
            <label>Status</label>
            <Form.Select
              className="status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="processing">🛠️ Processing</option>
              <option value="reviewing">🔍 Reviewing</option>
              <option value="completed" disabled={!isAdmin}>
                🎉 Completed (Admin Only)
              </option>
            </Form.Select>
          </div>
        </div>

        {/* Collaborators Dropdown */}
        {/* Collaborators Section - All Users Can View, Only Admins Can Add */}
        {selectedProject && (
          <div
            className="task-section-container"
            style={{ position: "relative" }}
          >
            <label>Collaborators</label>

            {/* Display Current Collaborators */}
            <div className="selected-assignees-container">
              {collaborators.length > 0 ? (
                collaborators.map((userId) => {
                  const member = availableCollaborators.find(
                    (m) => m.user_id === userId,
                  );
                  return member ? (
                    <div key={member.user_id} className="selected-assignee">
                      <span>{member.username}</span>
                      {isAdmin && (
                        <button
                          className="remove-assignee-btn"
                          onClick={() => removeCollaborator(member.user_id)}
                        >
                          ✖
                        </button>
                      )}
                    </div>
                  ) : null;
                })
              ) : (
                <span className="placeholder-text">
                  No collaborators added yet
                </span>
              )}
            </div>

            {/* Admins Can Add Collaborators */}
            {isAdmin && (
              <div
                className="custom-assignee-dropdown"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <span className="placeholder-text">+ Add Collaborators</span>
              </div>
            )}

            {/* Dropdown List - Only Admins Can See & Add */}
            {isAdmin && showDropdown && (
              <div ref={dropdownRef} className="assignee-dropdown-list">
                {availableCollaborators
                  .filter((member) => !collaborators.includes(member.user_id))
                  .map((member) => (
                    <div
                      key={member.user_id}
                      className="assignee-option"
                      onClick={() => addCollaborator(member.user_id)}
                    >
                      <span>{member.username}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* ✅ Restored Description Box */}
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

        {/* Buttons */}
        <div className="task-buttons">
          <Button variant="secondary" onClick={onHide}>
            Close
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Changes
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default TaskModal;
