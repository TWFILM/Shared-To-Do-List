package controllers

import (
	"net/http"
	"strconv"

	"github.com/CSCMU66/24cs212g10/models"
	"github.com/gin-gonic/gin"
)

// GET
func (db *DBController) GetTask(c *gin.Context) {
	projectID := c.Query("project_id")
	status := c.Query("status")
	//for filtering

	var tasks []models.Tasks
	query := db.Database

	if projectID != "" {
		if id, err := strconv.Atoi(projectID); err == nil {
			query = query.Where("project_id = ?", id)
		}
	}

	if status != "" {
		query = query.Where("status = ?", status)
	}

	if err := query.Find(&tasks).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to fetch tasks."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"results": tasks})
}

// GET: Get tasks assigned to the current user
func (db *DBController) GetUserTasks(c *gin.Context) {
	// Extract user ID from JWT token (middleware sets "user_id")
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	// Query tasks assigned to the current user using TaskUser table
	var tasks []models.Tasks
	err := db.Database.Joins("JOIN task_users ON tasks.id = task_users.task_id").
		Where("task_users.user_id = ?", userID).
		Find(&tasks).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to fetch user tasks."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"results": tasks})
}


// POST: Create Task and Assign to Current User
func (db *DBController) CreateTask(c *gin.Context) {
	var task models.Tasks
	if err := c.ShouldBindJSON(&task); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request body."})
		return
	}

	// Extract user ID from JWT token or session
	userID, exists := c.Get("user_id") // Assuming user_id is set in middleware
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthorized"})
		return
	}

	// Create the task
	if err := db.Database.Create(&task).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to create task."})
		return
	}

	// Assign the task to the current user
	taskUser := models.TaskUser{
		UserID: uint(userID.(int)), // Convert interface{} to uint
		TaskID: task.ID,
	}
	if err := db.Database.Create(&taskUser).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Task created, but failed to assign user."})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"results": task, "assigned_to": taskUser})
}


// PATCH
func (db *DBController) UpdateTask(c *gin.Context) {
	var task models.Tasks
	if err := c.ShouldBind(&task); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request body."})
		return
	}

	if err := db.Database.Updates(&task).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Bad request."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"results": task})
}

// DELETE
func (db *DBController) DeleteTask(c *gin.Context) {
	id := c.Param("id")
	var task models.Tasks

	if err := db.Database.Delete(&task, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to delete task."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Task deleted successfully."})
}

