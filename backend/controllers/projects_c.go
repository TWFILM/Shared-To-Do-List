package controllers

import (
	"net/http"
	// "time"

	"example.com/golang-restfulapi/models"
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

// POST
func (db *DBController) CreateProject(c *gin.Context) {
	var project models.Projects
	if err := c.ShouldBind(&project); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request body."})
		return
	}

	// Create the project in the database
	if err := db.Database.Create(&project).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to create project."})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"results": project})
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

