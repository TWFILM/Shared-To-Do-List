package controllers

import (
	"net/http"
	"strconv"

	"example.com/golang-restfulapi/models"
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

// POST
func (db *DBController) CreateTask(c *gin.Context) {
	var task models.Tasks
	if err := c.ShouldBind(&task); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request body."})
		return
	}

	if err := db.Database.Create(&task).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to create task."})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"results": task})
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
