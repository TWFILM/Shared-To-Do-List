// rotuers/collections_r.go
package routers

import (
	"github.com/CSCMU66/24cs212g10/controllers" // import controllers package
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func SetProjectRoutes(router *gin.RouterGroup, db *gorm.DB) {
	ctrls := controllers.DBController{Database: db}

	router.GET("projects", ctrls.GetProject)           // GET
	router.POST("projects", ctrls.CreateProject)       // POST
	router.PATCH("projects", ctrls.UpdateProject)      // PATCH
	router.DELETE("projects/:id", ctrls.DeleteProject) // DELETE
}

