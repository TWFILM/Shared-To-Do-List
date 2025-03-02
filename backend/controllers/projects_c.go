package controllers

import (
	"net/http"
	// "time"

	"github.com/CSCMU66/24cs212g10/models"
	"github.com/gin-gonic/gin"
)

// GET
func (db *DBController) GetProject(c *gin.Context) {
	_type := c.Query("type")
	var projects []models.Projects

	query := db.Database
	if _type != "" {
		query = query.Where("status = ?", _type)
	}

	if err := query.Find(&projects).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to fetch projects."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"results": projects})
}

// GET: Get tasks assigned to the current user
func (db *DBController) GetUserProjects(c *gin.Context) {
	// Extract user ID from JWT token (middleware sets "user_id")
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	// Query tasks assigned to the current user using TaskUser table
	var projects []models.Projects
	err := db.Database.Joins("JOIN project_users ON projects.id = project_users.project_id").
		Where("project_users.user_id = ?", userID).
		Find(&projects).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to fetch user projects."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"results": projects})
}

// POST
func (db *DBController) CreateProject(c *gin.Context) {
	var project models.Projects
	if err := c.ShouldBind(&project); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request body."})
		return
	}

	// Extract user ID from JWT token or session
	userID, exists := c.Get("user_id") // Assuming user_id is set in middleware
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	// Create the project in the database
	if err := db.Database.Create(&project).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to create project."})
		return
	}

	projectUser := models.ProjectUser{
		UserID: uint(userID.(int)), // Convert interface{} to uint
		ProjectID: project.ID,
		Role: "admin",
	}
	if err := db.Database.Create(&projectUser).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "project created, but failed to assign user."})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"results": project, "created_by": projectUser})
}

// PATCH
func (db *DBController) UpdateProject(c *gin.Context) {

	var projects models.Projects
	err := c.ShouldBind(&projects)

	result := db.Database.Updates(projects)

	if result.Error != nil || err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"meassage": "Bad request."})
	} else {
		c.JSON(http.StatusOK, gin.H{"results": &projects})
	}
}

// DELETE
func (db *DBController) DeleteProject(c *gin.Context) {
	id := c.Param("id")
	var projects models.Projects
	db.Database.Delete(&projects, id)

	c.JSON(http.StatusOK, gin.H{"message": http.StatusOK})
}


func (db *DBController) GetProjectUsers(c *gin.Context) {
	var projectUsers []models.ProjectUser
	userID := c.Query("user_id")
	projectID := c.Query("project_id")

	query := db.Database

	if userID != "" {
		query = query.Where("user_id = ?", userID)
	}

	if projectID != "" {
		query = query.Where("project_id = ?", projectID)
	}

	if err := query.Find(&projectUsers).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to fetch project users."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"results": projectUsers})
}

// POST: Add a member to a project
// POST: Add a member to a project OR update role if already exists
func (db *DBController) AddProjectMember(c *gin.Context) {
	var projectUser models.ProjectUser
	if err := c.ShouldBindJSON(&projectUser); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request body."})
		return
	}

	// Check if the user is already in the project
	var existingProjectUser models.ProjectUser
	err := db.Database.Where("project_id = ? AND user_id = ?", projectUser.ProjectID, projectUser.UserID).
		First(&existingProjectUser).Error

	if err == nil {
		// User already exists -> Update role instead
		existingProjectUser.Role = projectUser.Role
		if err := db.Database.Save(&existingProjectUser).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update member role."})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "Member role updated successfully.", "results": existingProjectUser})
		return
	}

	// If user is not in the project, add as a new member
	if err := db.Database.Create(&projectUser).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to add member to project."})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Member added successfully.", "results": projectUser})
}
