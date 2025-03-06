import { useParams, useLocation } from "react-router-dom";
import "../static/ProjectDetails.css";
import InviteModal from "../components/InviteModal";
import { useState, useEffect, useRef } from "react";
import TaskModal from "../components/TaskModal";
import OverviewModal from "../components/OverviewModal";

function ProjectDetails({ isSidebarOpen }) {
  const { id } = useParams(); // Project ID
  const location = useLocation();

  const projectName = location.state?.name || "Unknown Project";
  const [projectDescription, setProjectDescription] = useState(
    location.state?.description || "No description available.",
  );

  const [tasks, setTasks] = useState([]);
  const [taskColla, setTaskColla] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [taskInput, setTaskInput] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [selectedCollaborators, setSelectedCollaborators] = useState([]);
  const [collaborators, setCollaborators] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const [selectedTask, setSelectedTask] = useState(null);
  const [modalShow, setModalShow] = useState(false);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const taskRef = useRef(null);

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [members, setMembers] = useState([]);
  const [adminProjects, setAdminProjects] = useState([]);
  const [userId, setUserId] = useState(null);
  const [users, setUsers] = useState();
    const [hoveredTask, setHoveredTask] = useState(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (taskRef.current && !taskRef.current.contains(event.target)) {
        setIsAdding(false);
      }
    }

    if (isAdding) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isAdding]);

  useEffect(() => {
    fetchTaskUser();
    document.title = `My Project - ${projectName}`;
    fetchUser();
    fetchTasks();
  }, [id]);

  const fetchTaskUser = async () => {
    try {
        const taskUsersResponse = await fetch("http://localhost:3000/api/task_user", {
            method: "GET",
            credentials: "include",
        });
        const taskUsersData = await taskUsersResponse.json();
        setTaskColla(taskUsersData.results);
    } catch (error) {
        console.error("Error fetching tasks:", error);
    }
  };

  const fetchUser = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/user", {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();

      if (data && data.id) {
        setUserId(data.id);
        await fetchAdminProjects(data.id); // Fetch projects after userId is set
      }

      const alluser = await fetch("http://localhost:3000/api/users", {
        method: "GET",
        credentials: "include",
      });
      const allusers = await alluser.json();

      
      setUsers(allusers);
      
    } catch (error) {
      console.error("Error getting user:", error);
    }
  };

  const fetchAdminProjects = async (userId) => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/project_user?user_id=${userId}&project_id=${id}`,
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

  useEffect(() => {
    if (userId) {
      fetchProjectMembers(userId); // ✅ Now fetch only when `userId` is available
    }
  }, [userId]); // ✅ Runs when `userId` updates

  const fetchTasks = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/tasks?project_id=${id}`,
        {
          method: "GET",
          credentials: "include",
        },
      );
      const data = await response.json();
      // console.log("projects",data.results);
      setTasks(data.results || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const fetchProjectMembers = async () => {
    try {
      const response = await fetch(
        `http://localhost:3000/api/project_user?project_id=${id}`,
        {
          method: "GET",
          credentials: "include",
        },
      );

      if (!response.ok) throw new Error("Failed to fetch project members.");

      const membersData = await response.json();
      console.log("userid", userId);
      const filteredMembers = membersData.results.filter(
        (member) => member.user_id !== userId,
      );
      console.log("filter", filteredMembers);

      const usersResponse = await fetch("http://localhost:3000/api/users", {
        method: "GET",
        credentials: "include",
      });

      if (!usersResponse.ok) throw new Error("Failed to fetch users.");

      const usersData = await usersResponse.json();

      const updatedCollaborators = filteredMembers.map((member) => {
        const userDetails = usersData.find(
          (user) => user.id === member.user_id,
        );
        return {
          id: member.user_id,
          name: userDetails ? userDetails.username : "Unknown User",
          email: userDetails ? userDetails.email : "Unknown Email",
        };
      });

      setCollaborators(updatedCollaborators);
    } catch (error) {
      console.error("Error fetching project members:", error);
    }
  };

  // Call this when the component loads
  useEffect(() => {
    fetchProjectMembers();
  }, [id]);

  const allTasksCompleted = tasks.length > 0 && tasks.every(task => task.status === "completed");

  const addTask = async () => {
    if (taskInput.trim() !== "") {
      const newTask = {
        name: taskInput,
        description: "",
        status: "processing",
        due_date: taskDueDate ? new Date(taskDueDate).toISOString() : null,
        project_id: parseInt(id), // Ensure project ID is used
      };

      try {
        const response = await fetch("http://localhost:3000/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(newTask),
        });

        if (!response.ok) throw new Error("Failed to create task.");

        const taskData = await response.json();
        const taskId = taskData.results.id; // Get task ID

        // Assign multiple collaborators to the task
        if (selectedCollaborators.length > 0) {
          await assignCollaborators(taskId, selectedCollaborators);
        }

        await fetchTasks(); // Refresh task list
        fetchTaskUser();
      } catch (error) {
        console.error("Error adding task:", error);
      } finally {
        setTaskInput("");
        setTaskDueDate("");
        // setTaskProject('');
        setSelectedCollaborators([]); // Clear selection
        setIsAdding(false);
      }
    }
  };

  // Function to assign collaborators
  const assignCollaborators = async (taskId, collaboratorIds) => {
    try {
      const response = await fetch(
        "http://localhost:3000/api/tasks/assign_collaborators",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            task_id: parseInt(taskId), // Ensure task ID is a number
            collaborator_ids: collaboratorIds.map((id) => parseInt(id)), // Ensure all IDs are numbers
          }),
        },
      );

      if (!response.ok) throw new Error("Failed to assign collaborators.");

      console.log("✅ Collaborators assigned successfully.");
    } catch (error) {
      console.error("❌ Error assigning collaborators:", error);
    }
  };

  const completeTask = async (taskId, currentStatus) => {
    try {
      if (currentStatus === "completed") {
        await fetch(`http://localhost:3000/api/tasks/${taskId}`, {
          method: "DELETE",
          credentials: "include",
        });
      } else {
        const updatedTask = { id: taskId, status: "completed" };

        await fetch("http://localhost:3000/api/tasks", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(updatedTask),
        });
      }

      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleUpdateTask = async (updatedTask) => {
    try {
      const response = await fetch("http://localhost:3000/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updatedTask),
      });

      if (!response.ok) throw new Error("Failed to update task.");

      fetchTasks();
      fetchTaskUser();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      const response = await fetch(`http://localhost:3000/api/tasks/${taskId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to delete task.");
      }

      setTasks(tasks.filter(task => task.id !== taskId)); // Remove task from UI
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const getProjectName = (projectId) => {
    const project = projects.find((p) => p.id === projectId);
    return project ? project.name : null;
  };

  const addCollaborator = (userId) => {
    if (!selectedCollaborators.includes(userId)) {
      setSelectedCollaborators([...selectedCollaborators, userId]);
    }
  };

  const removeCollaborator = (userId) => {
    setSelectedCollaborators(
      selectedCollaborators.filter((id) => id !== userId),
    );
  };

  const handleInviteClose = () => {
    setIsInviteOpen(false);
    fetchProjectMembers(); // ✅ Re-fetch members when modal closes
  };

  useEffect(() => {
    setCollaborators(members); // ✅ Sync collaborators with updated members list
  }, [members]); // Runs whenever members update

  // Check if the user is an admin for the current project
  const isAdmin = adminProjects.includes(parseInt(id));

  const removeTaskFromList = (taskId) => {
    setTasks((prevTasks) => prevTasks.filter(task => task.id !== taskId));
  };

  const handleFinishProject = async () => {
    if (!window.confirm("Are you sure you want to finish and delete this project?")) return;

    try {
      // 🔹 ดึง Task ทั้งหมดที่อยู่ใน Project
      const taskResponse = await fetch(`http://localhost:3000/api/tasks?project_id=${id}`, {
        method: "GET",
        credentials: "include",
      });

      const taskData = await taskResponse.json();

      // 🔹 ลบ Task ทีละตัว
      if (taskData.results.length > 0) {
        for (const task of taskData.results) {
          await fetch(`http://localhost:3000/api/tasks/${task.id}`, {
            method: "DELETE",
            credentials: "include",
          });
        }
      }

      // 🔹 ลบ Project
      await fetch(`http://localhost:3000/api/projects/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      window.location.href = "/projects"; // ✅ รีไดเรกไปที่หน้า Projects
    } catch (error) {
      console.error("Error deleting project and tasks:", error);
    }
  };

  return (
    <div
      className={`projectDetails-container ${
        isSidebarOpen ? "sidebar-open" : "sidebar-closed"
      }`}
    >
      <div className="container">
        <div className="project-header">
          <div className="project-title">
            <h1>{projectName}</h1> <span className="sep">|</span>
            <span className="overview" onClick={() => setIsOverviewOpen(true)}>
              Overview
            </span>
          </div>

          {isAdmin && (
            <div className="header-actions">
              <div className="add-task-proj" onClick={() => setIsAdding(true)}>
                + Add task
              </div>
              <div className="invite-btn" onClick={() => setIsInviteOpen(true)}>
                + Invite
              </div>
    
              {allTasksCompleted && (
                <div>
                  <span className="sep">|</span>
                  <button className="complete-project-btn" onClick={handleFinishProject}>
                    ✅ Finish Project
                  </button>
                </div>
              )}
              {/* <button className="delete-project-btn" onClick={() => deleteProject(id)}>
                ❌ Delete Project
              </button> */}
            </div>
          )}
        </div>

        <div className="project-content">
          <div className="task-section">
            <table className="task-table">
              <thead className="table-head">
                <tr>
                  <th>Task name</th>
                  <th>Due date</th>
                  <th>Status</th>
                  <th>Collaborators</th>
                </tr>
              </thead>
              <tbody>
                {isAdding && (
                  <tr className="new-task-row" ref={taskRef}>
                    <td>
                      <input
                        type="text"
                        placeholder="Enter task name"
                        value={taskInput}
                        onChange={(e) => setTaskInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addTask()}
                        autoFocus
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        value={taskDueDate}
                        onChange={(e) => setTaskDueDate(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addTask()}
                      />
                    </td>

                    <td>
                      <span className="">
                        {/* Processing */}
                      </span>{" "}
                      {/* กำหนดค่าเริ่มต้นเป็น Processing เท่านั้น */}
                    </td>

                    <td>
                      <div
                        className="task-section-container"
                        style={{ position: "relative" }}
                      >
                        <div
                          className="custom-assignee-dropdown"
                          onClick={() => setShowDropdown(!showDropdown)}
                          onKeyDown={(e) => e.key === "Enter" && addTask()}
                        >
                          <div className="selected-assignees-container">
                            {selectedCollaborators.length > 0 ? (
                              selectedCollaborators.map((userId) => {
                                const member = collaborators.find(
                                  (m) => m.id === userId,
                                );
                                return member ? (
                                  <div
                                    key={member.id}
                                    className="selected-assignee"
                                  >
                                    <span>{member.name}</span>
                                    <button
                                      className="remove-assignee-btn"
                                      onClick={(e) => {
                                        e.stopPropagation(); // Prevent dropdown toggle
                                        removeCollaborator(member.id);
                                      }}
                                    >
                                      ✖
                                    </button>
                                  </div>
                                ) : null;
                              })
                            ) : (
                              <span className="placeholder-text">
                                Select collaborators
                              </span>
                            )}
                          </div>
                        </div>

                        {showDropdown && (
                          <div
                            ref={dropdownRef}
                            className="assignee-dropdown-list"
                          >
                            {collaborators
                              .filter(
                                (member) =>
                                  !selectedCollaborators.includes(member.id),
                              )
                              .map((member) => (
                                <div
                                  key={member.id}
                                  className="assignee-option"
                                  onClick={() => addCollaborator(member.id)}
                                >
                                  <span>{member.name}</span>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}

                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td className="task-name-cell">
                      <div
                        className="task-name-wrapper"
                        onMouseEnter={() => setHoveredTask(task.id)}
                        onMouseLeave={() => setHoveredTask(null)}
                        onClick={() => { setSelectedTask(task); setModalShow(true); }}
                      >
                        <span className="task-name-content">{task.name}</span>
                        {/* {console.log(task.project_id)} */}
                        {hoveredTask === task.id && isAdmin && (
                          <button className="delete-task-btn" 
                          onClick={(e) => { 
                            e.stopPropagation();
                            deleteTask(task.id);}}
                            disabled={!isAdmin}
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    </td>
                    
                    <td>
                      {task.due_date ? task.due_date.split("T")[0] : "N/A"}
                    </td>
                    
                    <td>
                      <span
                        className={`status-badge ${
                          task.status === "processing"
                            ? "status-processing"
                            : task.status === "reviewing"
                              ? "status-reviewing"
                              : "status-completed"
                        }`}
                      >
                        {task.status === "processing"
                          ? "Processing"
                          : task.status === "reviewing"
                            ? "Reviewing"
                            : "Completed"}
                      </span>
                    </td>
                    <td>
                      <div className="collaborators-list">
                        {taskColla.filter(collab => collab.task_id === task.id)
                          .map(collab => {
                            const user = users?.find(user => user.id === collab.user_id);
                            return (
                              <div key={collab.user_id} className="collaborator-item">
                                <img
                                  src={user?.avatar || "default-avatar.png"} // Use default if no avatar
                                  alt={user?.username || "User"}
                                  className="collaborator-avatar"
                                />
                              </div>
                            );
                          })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TaskModal
            show={modalShow}
            onHide={() => setModalShow(false)}
            task={selectedTask}
            onSave={handleUpdateTask}
            Ids={userId}
            onDelete={removeTaskFromList}
          />
        </div>

        <InviteModal
          show={isInviteOpen}
          onHide={handleInviteClose}
          members={members}
          setMembers={setMembers}
          projectId={id}
		      userId={userId}
        />
        <OverviewModal
          show={isOverviewOpen}
          onHide={() => setIsOverviewOpen(false)}
		      projectId={id}
          projectDescription={projectDescription}
          setProjectDescription={setProjectDescription}
          members={members}
		      setMembers={setMembers}
        />
      </div>
    </div>
  );
}

export default ProjectDetails;
