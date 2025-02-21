package routers

import (
	"example.com/golang-restfulapi/controllers"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func SetAuthRoutes(router *gin.RouterGroup, db *gorm.DB) {
	ctrls := controllers.DBController{Database: db}
	
	router.GET("/logout/:provider", ctrls.LogoutAuth)
	router.GET("/auth/:provider", ctrls.BeginAuthProviderCallback)
	router.GET("/auth/:provider/callback", ctrls.GetAuthCallbackFunction)
}
