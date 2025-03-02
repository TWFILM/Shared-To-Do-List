// rotuers/collections_r.go
package routers

import (
	"github.com/CSCMU66/24cs212g10/controllers" // import controllers package
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func SetUserRoutes(router *gin.RouterGroup, db *gorm.DB) {
	ctrls := controllers.DBController{Database: db}

	router.GET("user", ctrls.User)          // GET
	router.POST("login", ctrls.Login)       // POST
	router.POST("register", ctrls.Register) // POST
	router.POST("logout", ctrls.Logout)     // POST
	router.GET("users", ctrls.GetAllUsers)
	router.PUT("user/update", ctrls.UpdateUserProfile)
	router.GET("check-email", ctrls.CheckEmailExists) 
}

