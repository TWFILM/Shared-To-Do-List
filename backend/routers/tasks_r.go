package routers

import (
	"github.com/CSCMU66/24cs212g10/controllers" // import controllers package
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func SetTaskRoutes(router *gin.RouterGroup, db *gorm.DB) {
	ctrls := controllers.DBController{Database: db}

	router.GET("tasks", ctrls.GetTask)           // GET
	router.POST("tasks", ctrls.CreateTask)       // POST
	router.PATCH("tasks", ctrls.UpdateTask)      //PATCH
	router.DELETE("tasks/:id", ctrls.DeleteTask) // DELETE
}

